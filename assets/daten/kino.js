/* Übungsdatenbank „Kino Lichtspiel – Filme, Säle, Vorstellungen“ (für JOIN, Lektion 10).
   vorstellungen.film_id → filme.id, vorstellungen.saal_id → saele.id. Ein Wochenende im März 2026.
   verkauft ist nie größer als die Plätze im Saal; zwei Vorstellungen sind ausverkauft. Alles erfunden.
   Lizenz: CC BY-SA 4.0 · herrseibert.de · Erstellt von der KI Claude von Anthropic. */
Labor.daten("kino", {
  titel: "Kino Lichtspiel",
  sql: `
CREATE TABLE filme (
  id        INTEGER PRIMARY KEY,
  titel     TEXT,
  genre     TEXT,
  fsk       INTEGER,
  dauer_min INTEGER
);
CREATE TABLE saele (
  id      INTEGER PRIMARY KEY,
  name    TEXT,
  plaetze INTEGER,
  ist_3d  TEXT
);
CREATE TABLE vorstellungen (
  id       INTEGER PRIMARY KEY,
  film_id  INTEGER REFERENCES filme(id),
  saal_id  INTEGER REFERENCES saele(id),
  datum    TEXT,
  uhrzeit  TEXT,
  verkauft INTEGER
);
INSERT INTO filme VALUES
 (1,'Nachtfalter','Thriller',16,118),
 (2,'Die Pinguin-Bande','Animation',0,92),
 (3,'Funkloch','Komödie',12,101),
 (4,'Sternenfähre','Science-Fiction',12,134),
 (5,'Das stille Dorf','Horror',18,97),
 (6,'Elf Meter','Drama',12,109),
 (7,'Kraken!','Abenteuer',6,99),
 (8,'Der Fall Kesselberg','Krimi',16,115);
INSERT INTO saele VALUES
 (1,'Großer Saal',220,'ja'),
 (2,'Saal Blau',140,'nein'),
 (3,'Saal Rot',90,'ja'),
 (4,'Studio',40,'nein');
INSERT INTO vorstellungen VALUES
 (1,4,1,'2026-03-06','20:00',198),
 (2,2,2,'2026-03-06','15:00',87),
 (3,1,3,'2026-03-06','20:30',74),
 (4,3,2,'2026-03-06','18:00',112),
 (5,5,4,'2026-03-06','22:30',38),
 (6,7,1,'2026-03-07','14:00',154),
 (7,2,3,'2026-03-07','14:30',61),
 (8,4,1,'2026-03-07','20:00',220),
 (9,6,2,'2026-03-07','17:30',45),
 (10,8,3,'2026-03-07','20:15',83),
 (11,3,2,'2026-03-07','20:30',131),
 (12,5,4,'2026-03-07','23:00',40),
 (13,1,3,'2026-03-07','22:45',52),
 (14,2,1,'2026-03-08','11:00',176),
 (15,7,2,'2026-03-08','13:30',98),
 (16,4,1,'2026-03-08','17:00',187),
 (17,6,4,'2026-03-08','16:00',12),
 (18,8,2,'2026-03-08','19:00',66),
 (19,3,3,'2026-03-08','19:30',58),
 (20,1,1,'2026-03-08','20:30',143);
`,
});
