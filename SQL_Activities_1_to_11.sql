SELECT * FROM STUDENT
WHERE program = 'BSCS'
AND year_level >= 3;

SELECT * FROM STUDENT
WHERE gwa < 2.00
AND year_level > 1;

SELECT * FROM STUDENT
WHERE program = 'BSIT'
OR program = 'BSEMC';

SELECT * FROM STUDENT
WHERE NOT year_level = 1;

SELECT * FROM STUDENT
WHERE program = 'BSCS'
AND gwa < 1.80;

SELECT * FROM STUDENT
WHERE year_level = 1
OR gwa < 1.50;