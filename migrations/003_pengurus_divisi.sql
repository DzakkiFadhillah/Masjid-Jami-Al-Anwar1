UPDATE pengurus
SET jabatan = 'Divisi ' || substr(jabatan, 7)
WHERE jabatan LIKE 'Seksi %';
