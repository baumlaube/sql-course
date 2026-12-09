/* Übungsdatenbanken für „Fit für die Probe – Teil 3“: zwei neue, unbekannte Welten mit je drei Tabellen.
   „Musikschule Taktvoll“: Lehrer, Schüler und ihre Stunden. „Lieferdienst Heiße Kiste“: Kunden, Gerichte, Bestellungen.
   Alles erfunden. Lizenz: CC BY-SA 4.0 · herrseibert.de · Erstellt von der KI Claude von Anthropic. */
Labor.daten("musikschule", {
  titel: "Musikschule Taktvoll",
  sql: `
CREATE TABLE lehrer (
  id         INTEGER PRIMARY KEY,
  vorname    TEXT,
  nachname   TEXT,
  instrument TEXT
);
CREATE TABLE schueler (
  id       INTEGER PRIMARY KEY,
  vorname  TEXT,
  nachname TEXT,
  klasse   INTEGER,
  wohnort  TEXT
);
CREATE TABLE stunden (
  id          INTEGER PRIMARY KEY,
  schueler_id INTEGER REFERENCES schueler(id),
  lehrer_id   INTEGER REFERENCES lehrer(id),
  wochentag   TEXT,
  minuten     INTEGER,
  ende        TEXT
);
INSERT INTO lehrer VALUES
 (1,'Jana','Brandt','Klavier'),
 (2,'Mehmet','Aydın','Gitarre'),
 (3,'Sofia','Lindqvist','Geige'),
 (4,'Tobias','Reiter','Schlagzeug'),
 (5,'Agnieszka','Nowak','Gesang'),
 (6,'Paul','Hofer','Gitarre');
INSERT INTO schueler VALUES
 (1,'Lea','Berger',6,'Talheim'),
 (2,'Noah','Kaya',8,'Unterau'),
 (3,'Mia','Huber',4,'Oberdorf'),
 (4,'Elias','Wolf',10,'Bergfeld'),
 (5,'Emilia','Fischer',6,'Talheim'),
 (6,'Ben','Yılmaz',10,'Unterau'),
 (7,'Hanna','Schmid',9,'Talheim'),
 (8,'Luca','Weber',6,'Talheim'),
 (9,'Sophie','Roth',9,'Oberdorf'),
 (10,'Finn','Klein',4,'Talheim'),
 (11,'Amira','Haddad',3,'Bergfeld'),
 (12,'Jonas','Bauer',3,'Bergfeld'),
 (13,'Lina','Vogel',10,'Unterau'),
 (14,'Mats','Lang',9,'Unterau'),
 (15,'Zeynep','Demir',10,'Talheim'),
 (16,'Leon','Krause',8,'Oberdorf'),
 (17,'Clara','Maier',3,'Talheim'),
 (18,'Milan','Novak',10,'Talheim'),
 (19,'Ida','Lorenz',7,'Unterau'),
 (20,'Yusuf','Sommer',7,'Unterau');
INSERT INTO stunden VALUES
 (1,1,4,'Mittwoch',60,'2025-12-19'),
 (2,1,5,'Mittwoch',30,NULL),
 (3,2,5,'Mittwoch',30,NULL),
 (4,3,6,'Freitag',45,NULL),
 (5,3,3,'Montag',60,NULL),
 (6,4,4,'Mittwoch',30,NULL),
 (7,4,4,'Montag',45,NULL),
 (8,5,4,'Montag',30,NULL),
 (9,6,6,'Mittwoch',45,'2025-12-19'),
 (10,7,2,'Mittwoch',30,NULL),
 (11,7,1,'Freitag',30,NULL),
 (12,8,4,'Freitag',45,NULL),
 (13,9,6,'Mittwoch',45,NULL),
 (14,10,2,'Donnerstag',60,'2025-07-31'),
 (15,11,4,'Freitag',30,'2025-12-19'),
 (16,11,5,'Mittwoch',60,'2025-12-19'),
 (17,12,6,'Mittwoch',60,NULL),
 (18,12,3,'Mittwoch',45,'2025-12-19'),
 (19,13,4,'Mittwoch',30,'2025-12-19'),
 (20,14,5,'Dienstag',30,'2025-12-19'),
 (21,15,6,'Donnerstag',45,NULL),
 (22,15,6,'Freitag',45,NULL),
 (23,16,4,'Freitag',30,NULL),
 (24,16,6,'Mittwoch',45,NULL),
 (25,17,4,'Freitag',45,NULL),
 (26,17,2,'Dienstag',45,NULL),
 (27,18,5,'Mittwoch',60,NULL),
 (28,19,1,'Dienstag',45,'2025-12-19'),
 (29,20,2,'Dienstag',45,NULL),
 (30,20,2,'Montag',30,'2025-07-31');
`,
});

Labor.daten("lieferdienst", {
  titel: "Lieferdienst Heiße Kiste",
  sql: `
CREATE TABLE kunden (
  id        INTEGER PRIMARY KEY,
  vorname   TEXT,
  nachname  TEXT,
  stadtteil TEXT
);
CREATE TABLE gerichte (
  id        INTEGER PRIMARY KEY,
  name      TEXT,
  kategorie TEXT,
  preis     REAL
);
CREATE TABLE bestellungen (
  id         INTEGER PRIMARY KEY,
  kunde_id   INTEGER REFERENCES kunden(id),
  gericht_id INTEGER REFERENCES gerichte(id),
  datum      TEXT,
  menge      INTEGER,
  geliefert  TEXT
);
INSERT INTO kunden VALUES
 (1,'Anna','Kowalski','Altstadt'),
 (2,'Deniz','Arslan','Hafen'),
 (3,'Marie','Huber','Nordend'),
 (4,'Felix','Braun','Altstadt'),
 (5,'Sara','Haddad','Hafen'),
 (6,'Tim','Schulz','Westpark'),
 (7,'Nele','Fuchs','Nordend'),
 (8,'Omar','Saleh','Westpark'),
 (9,'Lena','Graf','Altstadt'),
 (10,'Jan','Peters','Hafen'),
 (11,'Mira','Engel','Nordend'),
 (12,'Can','Öztürk','Westpark'),
 (13,'Ella','Busch','Altstadt'),
 (14,'Max','Winter','Hafen'),
 (15,'Rosa','Keller','Nordend');
INSERT INTO gerichte VALUES
 (1,'Pizza Margherita','Pizza',8.5),
 (2,'Pizza Salami','Pizza',9.5),
 (3,'Pizza Funghi','Pizza',9.0),
 (4,'Pizza Diavola','Pizza',10.5),
 (5,'Spaghetti Bolognese','Pasta',9.0),
 (6,'Penne Arrabbiata','Pasta',8.5),
 (7,'Lasagne','Pasta',11.0),
 (8,'Bauernsalat','Salat',7.5),
 (9,'Thunfischsalat','Salat',8.0),
 (10,'Tiramisu','Dessert',4.5),
 (11,'Panna cotta','Dessert',4.0),
 (12,'Pizza Spinaci','Pizza',10.0);
INSERT INTO bestellungen VALUES
 (1,10,6,'2025-10-03',1,'18:28'),
 (2,2,6,'2025-10-06',1,'21:28'),
 (3,4,2,'2025-10-01',2,'18:20'),
 (4,3,5,'2025-10-03',2,'17:51'),
 (5,6,10,'2025-10-02',1,'21:50'),
 (6,8,6,'2025-10-06',2,'20:36'),
 (7,1,7,'2025-10-02',2,'20:53'),
 (8,9,7,'2025-10-05',3,'18:02'),
 (9,8,11,'2025-10-06',1,'19:34'),
 (10,15,4,'2025-10-07',2,NULL),
 (11,5,2,'2025-10-07',3,'17:57'),
 (12,9,4,'2025-10-04',3,'17:30'),
 (13,2,3,'2025-10-05',2,'17:33'),
 (14,7,1,'2025-10-05',1,NULL),
 (15,5,9,'2025-10-04',1,'17:22'),
 (16,4,2,'2025-10-05',1,'17:10'),
 (17,13,5,'2025-10-07',1,NULL),
 (18,8,11,'2025-10-05',1,'17:48'),
 (19,4,5,'2025-10-05',2,'20:03'),
 (20,6,1,'2025-10-07',1,NULL),
 (21,1,2,'2025-10-01',1,NULL),
 (22,14,12,'2025-10-01',1,'20:20'),
 (23,6,2,'2025-10-03',1,'20:37'),
 (24,6,5,'2025-10-02',1,'20:07'),
 (25,9,1,'2025-10-06',1,'17:36'),
 (26,1,6,'2025-10-04',3,'21:24'),
 (27,13,1,'2025-10-05',3,'17:23'),
 (28,8,12,'2025-10-03',1,'20:29'),
 (29,4,4,'2025-10-05',2,'21:04'),
 (30,4,7,'2025-10-02',2,'19:23'),
 (31,13,5,'2025-10-01',3,'17:52'),
 (32,11,9,'2025-10-07',1,'17:46'),
 (33,10,9,'2025-10-01',1,'17:30'),
 (34,4,7,'2025-10-01',3,'21:06'),
 (35,15,7,'2025-10-02',1,'19:53'),
 (36,1,2,'2025-10-06',1,'19:37'),
 (37,13,2,'2025-10-01',2,'21:32'),
 (38,12,4,'2025-10-01',2,'17:59'),
 (39,1,9,'2025-10-03',1,'18:52'),
 (40,4,3,'2025-10-06',2,'21:44');
`,
});
