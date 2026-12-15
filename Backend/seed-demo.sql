-- Datos ficticios para una demostración local.
-- Ejecuta Backend/base-de-datos.sql antes de cargar estos ejemplos.
-- El script omite cualquier fila cuyo código o DNI ya exista.
USE registro_estudiantes;

INSERT INTO estudiantes (codigo, dni, nombres, apellidos, correo, carrera_profesional)
SELECT demo.codigo, demo.dni, demo.nombres, demo.apellidos, demo.correo, demo.carrera_profesional
FROM (
    SELECT 'DEMO-001' AS codigo, '00099001' AS dni, 'Lucía' AS nombres,
           'Vega Rojas' AS apellidos, 'lucia@example.com' AS correo,
           'Ingeniería de Sistemas' AS carrera_profesional
    UNION ALL
    SELECT 'DEMO-002', '00099002', 'Mateo', 'Paredes León', 'mateo@example.com',
           'Ingeniería Civil'
    UNION ALL
    SELECT 'DEMO-003', '00099003', 'Elena', 'Campos Díaz', 'elena@example.com',
           'Ingeniería Eléctrica'
) AS demo
WHERE NOT EXISTS (
    SELECT 1
    FROM estudiantes AS existente
    WHERE existente.codigo = demo.codigo OR existente.dni = demo.dni
);

