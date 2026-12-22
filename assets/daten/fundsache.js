/* Übungsdatenbank „Fundsache im Taxi“ – ein kleiner Fall mit Teilwissen (Lektion 11, ★ Freiwillig).
   Alle Taxis, Kennzeichen und Personen sind ausgedacht. Lizenz: CC BY-SA 4.0 · herrseibert.de · Erstellt von der KI Claude von Anthropic. */
Labor.daten("fundsache", {
  titel: "Fundsache im Taxi",
  sql: `
CREATE TABLE taxis (
  id          INTEGER PRIMARY KEY,
  kennzeichen TEXT,
  fahrer      TEXT
);
CREATE TABLE fahrten (
  id      INTEGER PRIMARY KEY,
  taxi_id INTEGER REFERENCES taxis(id),
  start   TEXT,
  ziel    TEXT,
  beginn  TEXT
);
INSERT INTO taxis VALUES
 (1,'A-WK 517','Petra Huber'),
 (2,'A-BW 251','Mehmet Arslan'),
 (3,'A-KL 5102','Sven Maier'),
 (4,'A-WE 3080','Olga Novak'),
 (5,'A-MW 4451','Lukas Brandl'),
 (6,'A-RT 1209','Ayşe Demir'),
 (7,'A-WR 815','Tim Lechner'),
 (8,'A-SG 7733','Hanna Fuchs');
INSERT INTO fahrten VALUES
 (1,1,'Hauptbahnhof','Uniklinik','2025-11-21 17:40'),
 (2,2,'Hauptbahnhof','Göggingen','2025-11-21 19:25'),
 (3,3,'Hauptbahnhof','Lechhausen','2025-11-21 19:10'),
 (4,4,'Hauptbahnhof','Pfersee','2025-11-21 19:45'),
 (5,5,'Königsplatz','Haunstetten','2025-11-21 19:35'),
 (6,7,'Hauptbahnhof','Oberhausen','2025-11-21 19:50'),
 (7,1,'Messe','Hauptbahnhof','2025-11-21 20:30'),
 (8,6,'Hauptbahnhof','Kriegshaber','2025-11-21 19:05'),
 (9,8,'Rathausplatz','Hauptbahnhof','2025-11-21 19:15'),
 (10,5,'Hauptbahnhof','Stadtbergen','2025-11-21 20:15'),
 (11,2,'Hauptbahnhof','Innenstadt','2025-11-20 19:30'),
 (12,3,'Plärrer','Hauptbahnhof','2025-11-21 18:50');
`,
});
