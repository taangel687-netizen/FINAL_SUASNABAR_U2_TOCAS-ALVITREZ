package pe.uncp.registro;

import jakarta.validation.constraints.*;

public record DatosEstudiante(
    @NotBlank(message = "Ingresa el código.") @Size(max = 30, message = "El código admite hasta {max} caracteres.") String codigo,
    @NotBlank(message = "Ingresa el DNI.") @Pattern(regexp = "[0-9]{8}", message = "El DNI debe tener 8 dígitos.") String dni,
    @NotBlank(message = "Ingresa los nombres.") @Size(max = 100, message = "Los nombres admiten hasta {max} caracteres.") String nombres,
    @NotBlank(message = "Ingresa los apellidos.") @Size(max = 100, message = "Los apellidos admiten hasta {max} caracteres.") String apellidos,
    @NotBlank(message = "Ingresa el correo electrónico.") @Email(message = "Ingresa un correo electrónico válido.") @Size(max = 254, message = "El correo admite hasta {max} caracteres.") String correo,
    @NotBlank(message = "Ingresa la carrera profesional.") @Size(max = 150, message = "La carrera admite hasta {max} caracteres.") String carreraProfesional
) {}
