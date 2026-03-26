import { dev } from '$app/environment';
import { env } from '$env/dynamic/private';
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { Readable } from 'node:stream';

const r2Client = (() => {
	const endpoint = env.R2_ENDPOINT;
	const accessKeyId = env.R2_ACCESS_KEY_ID;
	const secretAccessKey = env.R2_SECRET_ACCESS_KEY;
	if (!endpoint || !accessKeyId || !secretAccessKey) return null;
	return new S3Client({
		region: env.R2_REGION || 'auto',
		endpoint,
		credentials: { accessKeyId, secretAccessKey },
		forcePathStyle: true
	});
})();

function getBucketName(): string | null {
	return env.R2_BUCKET || null;
}

export async function putUpload(
	platform: App.Platform | undefined,
	filename: string,
	data: Uint8Array,
	contentType: string
): Promise<void> {
	const bucket = platform?.env?.UPLOADS_BUCKET;
	if (bucket) {
		await bucket.put(filename, data, { httpMetadata: { contentType } });
		return;
	}

	const bucketName = getBucketName();
	if (r2Client && bucketName) {
		await r2Client.send(
			new PutObjectCommand({
				Bucket: bucketName,
				Key: filename,
				Body: data,
				ContentType: contentType
			})
		);
		return;
	}

	if (dev) {
		const { mkdir, writeFile } = await import('node:fs/promises');
		const { join } = await import('node:path');
		const uploadsDir = join(process.cwd(), 'uploads');
		await mkdir(uploadsDir, { recursive: true });
		await writeFile(join(uploadsDir, filename), data);
		return;
	}
	throw new Error('No upload storage configured. Set Cloudflare R2 binding or R2 S3 env vars.');
}

export async function getUpload(
	platform: App.Platform | undefined,
	filename: string
): Promise<{ body: ReadableStream; contentType: string } | null> {
	const bucket = platform?.env?.UPLOADS_BUCKET;
	if (bucket) {
		const obj = await bucket.get(filename);
		if (!obj?.body) return null;
		const contentType = obj.httpMetadata?.contentType ?? 'application/octet-stream';
		return { body: obj.body, contentType };
	}

	const bucketName = getBucketName();
	if (r2Client && bucketName) {
		const obj = await r2Client.send(
			new GetObjectCommand({
				Bucket: bucketName,
				Key: filename
			})
		);
		if (!obj.Body) return null;
		const contentType = obj.ContentType || 'application/octet-stream';
		const body = obj.Body as unknown;
		if (typeof (body as { transformToWebStream?: () => ReadableStream }).transformToWebStream === 'function') {
			return { body: (body as { transformToWebStream: () => ReadableStream }).transformToWebStream(), contentType };
		}
		if (body instanceof Readable) {
			return { body: Readable.toWeb(body) as ReadableStream, contentType };
		}
		return null;
	}

	if (dev) {
		const { readFile } = await import('node:fs/promises');
		const { join } = await import('node:path');
		try {
			const buf = await readFile(join(process.cwd(), 'uploads', filename));
			return {
				body: new ReadableStream({
					start(controller) {
						controller.enqueue(new Uint8Array(buf));
						controller.close();
					}
				}),
				contentType: 'application/octet-stream'
			};
		} catch {
			return null;
		}
	}
	return null;
}
