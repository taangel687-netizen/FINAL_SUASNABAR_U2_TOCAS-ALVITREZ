package pe.uncp.registro;

import jakarta.validation.constraints.*;

public record DatosEstudiante(
    @NotBlank @Size(max = 30) String codigo,
    @NotBlank @Pattern(regexp = "[0-9]{8}", message = "Debe tener 8 dígitos") String dni,
    @NotBlank @Size(max = 100) String nombres,
    @NotBlank @Size(max = 100) String apellidos,
    @NotBlank @Email @Size(max = 254) String correo,
    @NotBlank @Size(max = 150) String carreraProfesional
) {}
