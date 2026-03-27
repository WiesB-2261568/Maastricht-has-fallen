# Database Migraties

Dit document bevat instructies voor het uitvoeren van database migraties voor de "Maastricht Has Fallen" applicatie.

## Overzicht

De migraties in deze map voegen ondersteuning toe voor meerdere foto's per inzending.

## Migraties

### 0001_add_inzending_photo_table.sql

Deze migratie voegt de volgende functionaliteit toe:

1. **Nieuwe tabel `inzending_photo`**
   - Ondersteunt meerdere foto's per inzending
   - Bevat velden: `id`, `inzending_id`, `photo_path`, `order`, `uploaded_at`
   - Cascade delete: als een inzending wordt verwijderd, worden ook de foto's verwijderd

2. **Data migratie**
   - Alle bestaande foto's uit de `inzending.photo_path` kolom worden automatisch gemigreerd naar de nieuwe `inzending_photo` tabel
   - De originele `photo_path` kolom blijft bestaan voor backward compatibility

3. **Index**
   - Index op `inzending_id` voor snellere queries

## Migratie uitvoeren

### Optie 1: Automatisch met Drizzle Kit

```bash
npm run db:generate
npm run db:migrate
```

### Optie 2: Handmatig via psql

```bash
psql -U your_username -d your_database -f migrations/0001_add_inzending_photo_table.sql
```

### Optie 3: Via database client

Kopieer de inhoud van `0001_add_inzending_photo_table.sql` en voer het uit in je favoriete database client (pgAdmin, DBeaver, etc.).

## Verificatie

Na het uitvoeren van de migratie, controleer het volgende:

1. De tabel `inzending_photo` bestaat:
   ```sql
   SELECT * FROM information_schema.tables WHERE table_name = 'inzending_photo';
   ```

2. Alle bestaande foto's zijn gemigreerd:
   ```sql
   SELECT COUNT(*) FROM inzending_photo;
   -- Dit aantal zou gelijk moeten zijn aan het aantal inzendingen met foto's
   ```

3. De relatie werkt correct:
   ```sql
   SELECT i.id, i.photo_path as old_path, ip.photo_path as new_path 
   FROM inzending i 
   LEFT JOIN inzending_photo ip ON i.id = ip.inzending_id 
   LIMIT 5;
   ```

## Rollback

Als je de migratie wilt terugdraaien:

```sql
-- Verwijder de tabel (cascade verwijdert ook de index)
DROP TABLE IF EXISTS inzending_photo CASCADE;

-- Verwijder het comment
COMMENT ON COLUMN inzending.photo_path IS NULL;
```

⚠️ **Let op**: Dit verwijdert alle foto's die na de migratie zijn toegevoegd!

## Nieuwe functionaliteit

Na deze migratie kunnen gebruikers:

- ✅ Tot 10 foto's per opdracht uploaden
- ✅ Door foto's navigeren in de admin interface
- ✅ Meerdere foto's bekijken in de lightbox
- ✅ Foto's in een specifieke volgorde bekijken

De oude `photo_path` kolom wordt nog steeds ingevuld met de eerste foto voor backward compatibility, maar alle nieuwe functionaliteit gebruikt de `inzending_photo` tabel.