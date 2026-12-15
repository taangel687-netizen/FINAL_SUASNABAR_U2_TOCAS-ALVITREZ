package pe.uncp.registro;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/students")
public class EstudianteController {
    private final EstudianteRepository estudiantes;

    public EstudianteController(EstudianteRepository estudiantes) {
        this.estudiantes = estudiantes;
    }

    @GetMapping
    public List<Estudiante> listar() {
        return estudiantes.findAll(Sort.by("apellidos", "nombres", "id"));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Estudiante registrar(@Valid @RequestBody DatosEstudiante datos) {
        Estudiante estudiante = new Estudiante();
        estudiante.actualizar(datos);
        return estudiantes.save(estudiante);
    }

    @PutMapping("/{id}")
    @Transactional
    public Estudiante actualizar(@PathVariable Long id, @Valid @RequestBody DatosEstudiante datos) {
        Estudiante estudiante = buscar(id);
        estudiante.actualizar(datos);
        return estudiante;
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void eliminar(@PathVariable Long id) {
        estudiantes.delete(buscar(id));
    }

    private Estudiante buscar(Long id) {
        return estudiantes.findById(id).orElseThrow(() ->
            new ResponseStatusException(HttpStatus.NOT_FOUND, "El estudiante no existe."));
    }
}
