package pe.uncp.registro;

import jakarta.persistence.*;

@Entity
@Table(name = "estudiantes")
public class Estudiante {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 30)
    private String codigo;
    @Column(nullable = false, unique = true, length = 8)
    private String dni;
    @Column(nullable = false, length = 100)
    private String nombres;
    @Column(nullable = false, length = 100)
    private String apellidos;
    @Column(nullable = false, length = 254)
    private String correo;
    @Column(nullable = false, length = 150)
    private String carreraProfesional;

    protected Estudiante() {}

    void actualizar(DatosEstudiante datos) {
        codigo = datos.codigo().strip();
        dni = datos.dni();
        nombres = datos.nombres().strip();
        apellidos = datos.apellidos().strip();
        correo = datos.correo().strip();
        carreraProfesional = datos.carreraProfesional().strip();
    }

    public Long getId() { return id; }
    public String getCodigo() { return codigo; }
    public String getDni() { return dni; }
    public String getNombres() { return nombres; }
    public String getApellidos() { return apellidos; }
    public String getCorreo() { return correo; }
    public String getCarreraProfesional() { return carreraProfesional; }
}
