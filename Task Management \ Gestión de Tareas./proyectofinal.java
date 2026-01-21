import javax.swing.*;
import java.awt.*;
import java.io.*;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.Arrays;
import java.util.Comparator;
class Usuario implements Serializable {
    protected int id; // ID del usuario
    protected String nombre; // Nombre del usuario
    protected String nickname; // nickname del usuario
    protected String email; // email del usuario
    protected String password; // Contraseña del usuario

    // Se leen los datos y "argumentos" del usuario
    public Usuario(int id, String nombre, String nickname, String email, String password) {
        this.id = id;
        this.nombre = nombre;
        this.nickname = nickname;
        this.email = email;
        this.password = password;
    }

    // Se accede a los datos del usuario
    public int getId() { return id; }
    public String getNombre() { return nombre; }
    public String getNickname() { return nickname; }
    public String getEmail() { return email; }
    public String getPassword() { return password; }

    @Override
    // Estructura para leer los datos del usuario
    public String toString() {
        return id + " - " + nickname + " (" + nombre + ")";
    }
}
// Se le asigna Usuario como argumento a la clase Administrador
class Administrador extends Usuario {
    public Administrador(int id, String nombre, String nickname, String email, String password) {
        super(id, nombre, nickname, email, password);
    }
}

// Se le asigna Usuario como argumento a la clase Desarrollador
class Desarrollador extends Usuario {
    public Desarrollador(int id, String nombre, String nickname, String email, String password) {
        super(id, nombre, nickname, email, password);
    }
}

// Se le asigna Usuario como argumento a la clase Invitado
class Invitado extends Usuario {
    public Invitado(int id, String nombre, String nickname, String email, String password) {
        super(id, nombre, nickname, email, password); // Misma estructura que el Usuario
    }
}

// Tareas dentro del programa
class Tarea implements Serializable {
    // Estados de la tarea
    public enum Estado { PENDIENTE, EN_CURSO, COMPLETADA }

    // Elementos de la tarea (ID, Usuario responsable de la tarea,
    // descripción, estado, fechas [estimadas] de inicio y finalización)
    private int id;
    private Usuario usuario;
    private String descripcion;
    private Estado estado;

    private LocalDate fechaEstimadaInicio;
    private LocalDate fechaInicio;
    private LocalDate fechaEstimadaFinal;
    private LocalDate fechaFinal;
    
    // Se asigna y revisa la fecha de la tarea
    public Tarea(int id, Usuario usuario, String descripcion,
                 LocalDate fechaEstimadaInicio, LocalDate fechaEstimadaFinal) throws Exception {

        if (fechaEstimadaInicio.isBefore(LocalDate.now()))
            throw new Exception("La fecha estimada de inicio no puede ser anterior a hoy.");
        if (fechaEstimadaFinal.isBefore(fechaEstimadaInicio))
            throw new Exception("La fecha estimada de finalización debe ser posterior o igual a la estimada de inicio.");

        this.id = id;
        this.usuario = usuario;
        this.descripcion = descripcion;
        this.estado = Estado.PENDIENTE;
        this.fechaEstimadaInicio = fechaEstimadaInicio;
        this.fechaEstimadaFinal = fechaEstimadaFinal;
    }
    // modificación de atributos y argumentos
    public int getId() { return id; }
    public Usuario getUsuario() { return usuario; }
    public void setUsuario(Usuario u) { usuario = u; }
    public String getDescripcion() { return descripcion; }
    public void setDescripcion(String d) { descripcion = d; }
    public Estado getEstado() { return estado; }

    public LocalDate getFechaEstimadaInicio() { return fechaEstimadaInicio; }
    public LocalDate getFechaInicio() { return fechaInicio; }
    public LocalDate getFechaEstimadaFinal() { return fechaEstimadaFinal; }
    public LocalDate getFechaFinal() { return fechaFinal; }

    // Set para la validación de la fecha de inicio
    public void setFechaEstimadaInicio(LocalDate d) throws Exception {
        if (d.isBefore(LocalDate.now())) throw new Exception("La fecha estimada de inicio no puede ser anterior a hoy.");
        if (fechaEstimadaFinal != null && d.isAfter(fechaEstimadaFinal)) throw new Exception("La fecha estimada de inicio no puede ser posterior a la estimada final.");
        fechaEstimadaInicio = d;
    }

    // Set para la fecha estimada final
    public void setFechaEstimadaFinal(LocalDate d) throws Exception {
        if (d.isBefore(fechaEstimadaInicio)) throw new Exception("La fecha estimada de finalización no puede ser anterior a la estimada de inicio.");
        fechaEstimadaFinal = d;
    }

    // Inicio de la fecha de inicio y la tarea pasa a estar En Curso
    public void iniciar() throws Exception {
        if (estado != Estado.PENDIENTE) throw new Exception("Solo puede iniciarse una tarea que esté Pendiente.");
        estado = Estado.EN_CURSO;
        fechaInicio = LocalDate.now();
    }

    // Inicio de la fecha de inicio y la tarea pasa a estar Completada
    public void completar() throws Exception {
        if (estado != Estado.EN_CURSO) throw new Exception("Solo puede completarse una tarea que esté En Curso.");
        estado = Estado.COMPLETADA;
        fechaFinal = LocalDate.now();
    }

    // Cambiamos el estado de la tarea según el atributo que tenga esta misma
    public void setEstadoDirecto(Estado nuevo) throws Exception {
        if (nuevo == Estado.EN_CURSO) {
            iniciar(); // Inicia solo si estaba pendiente
        } else if (nuevo == Estado.COMPLETADA) {
            if (estado == Estado.PENDIENTE) {
                throw new Exception("No se puede marcar directamente como Completada. Debe pasar por En Curso.");
            }
            completar(); // En Curso es la única forma de que la tarea se pueda completar
        } else if (nuevo == Estado.PENDIENTE) {
            if (estado == Estado.EN_CURSO || estado == Estado.COMPLETADA)
                throw new Exception("No se puede regresar a Pendiente desde " + estado);
        }
    }

    // Representación de la tarea según las fechas y el estado de la misma
    @Override
    public String toString() {
        String fei = (fechaEstimadaInicio == null ? "-" : fechaEstimadaInicio.toString());
        String fi  = (fechaInicio == null ? "-" : fechaInicio.toString());
        String fef = (fechaEstimadaFinal == null ? "-" : fechaEstimadaFinal.toString());
        String ff  = (fechaFinal == null ? "-" : fechaFinal.toString());
        return String.format("T[%d] %s | %s | Usuario:%s | FEI:%s FI:%s FEF:%s FF:%s",
                id, estado, descripcion, usuario.getNickname(), fei, fi, fef, ff);
    }
}

// Clases de los usuarios y tareas
class ListaTareas implements Serializable {
    public Usuario[] usuarios = new Usuario[200];
    public Tarea[] tareas = new Tarea[500];
    public int contadorUsuarios = 0;
    public int contadorTareas = 0;

    // ID para el próximo usuario
    public int nextUserId() {
        int max = 0;
        for (int i = 0; i < contadorUsuarios; i++) if (usuarios[i] != null) max = Math.max(max, usuarios[i].getId());
        return max + 1;
    }
    // ID para la próxima tarea
    public int nextTareaId() {
        int max = 0;
        for (int i = 0; i < contadorTareas; i++) if (tareas[i] != null) max = Math.max(max, tareas[i].getId());
        return max + 1;
    }
    
    // Cargamos los usuarios y tareas desde archivo binario
    // En caso de fallar, se crea una lista con usuarios de ejemplo
    public static ListaTareas cargar() {
        try {
            ObjectInputStream in = new ObjectInputStream(new FileInputStream("data.bin"));
            ListaTareas lt = (ListaTareas) in.readObject();
            in.close();
            return lt;
        } catch (Exception e) {
            ListaTareas lt = new ListaTareas();
            lt.usuarios[lt.contadorUsuarios++] = new Administrador(1, "Administrador", "admin", "admin@mail.com", "admin123");
            lt.usuarios[lt.contadorUsuarios++] = new Desarrollador(2, "Dev Ejemplo", "desa", "desa@mail.com", "desa123");
            lt.usuarios[lt.contadorUsuarios++] = new Invitado(3, "Invitado Ejemplo", "invit", "invit@mail.com", "invit123");
            return lt;
        }
    }
    
    // Se almacena el estado actual en un archivo binario
    public void guardar() throws Exception {
        ObjectOutputStream out = new ObjectOutputStream(new FileOutputStream("data.bin"));
        out.writeObject(this);
        out.close();
    }

    // Se agrega usuario que no esté duplicado
    public void agregarUsuario(Usuario u) throws Exception {
        for (int i = 0; i < contadorUsuarios; i++) {
            if (usuarios[i] != null) {
                if (usuarios[i].getNickname().equalsIgnoreCase(u.getNickname()))
                    throw new Exception("El nickname ya existe.");
                if (usuarios[i].getEmail().equalsIgnoreCase(u.getEmail()))
                    throw new Exception("El correo ya está registrado.");
            }
        }
        usuarios[contadorUsuarios++] = u;
        guardar();
    }

    // Buscamos usuario por nickname o email; en caso de no encontrarlo, mandamos "null"
    public Usuario buscarPorNicknameOEmail(String dato) {
        for (int i = 0; i < contadorUsuarios; i++) {
            if (usuarios[i] != null) {
                if (usuarios[i].getNickname().equalsIgnoreCase(dato) || usuarios[i].getEmail().equalsIgnoreCase(dato))
                    return usuarios[i];
            }
        }
        return null;
    }

    //Buscamos usuario por ID
    public Usuario buscarPorId(int id) {
        for (int i = 0; i < contadorUsuarios; i++) if (usuarios[i] != null && usuarios[i].getId() == id) return usuarios[i];
        return null;
    }

    // Agregamos la tarea a la lista
    public void agregarTarea(Tarea t) throws Exception {
        tareas[contadorTareas++] = t;
        guardar();
    }

    // Buscamos tarea por ID; en caso de no encontrarla, mandamos "null"
    public Tarea buscarTareaPorId(int id) {
        for (int i = 0; i < contadorTareas; i++) if (tareas[i] != null && tareas[i].getId() == id) return tareas[i];
        return null;
    }

    // Se elimina una tarea por ID y la reemplazamos por la última almacenada
    public void eliminarTarea(int id) throws Exception {
        for (int i = 0; i < contadorTareas; i++) {
            if (tareas[i] != null && tareas[i].getId() == id) {
                tareas[i] = tareas[contadorTareas - 1];
                tareas[contadorTareas - 1] = null;
                contadorTareas--;
                guardar();
                return;
            }
        }
        throw new Exception("Tarea no encontrada.");
    }

    // Se regresan las Tareas no nulas
    public Tarea[] obtenerTodas() {
        return Arrays.stream(tareas, 0, contadorTareas).filter(x -> x != null).toArray(Tarea[]::new);
    }
    // Tareas de un determinado usuario
    public Tarea[] obtenerPorUsuario(Usuario u) {
        return Arrays.stream(tareas, 0, contadorTareas).filter(x -> x != null && x.getUsuario().equals(u)).toArray(Tarea[]::new);
    }
    // Regresa las tareas con un estado en espefico
    public Tarea[] filtrarPorEstado(Tarea.Estado e) {
        return Arrays.stream(tareas, 0, contadorTareas).filter(x -> x != null && x.getEstado() == e).toArray(Tarea[]::new);
    }
    // Tareas por usuario
    public Tarea[] filtrarPorUsuario(Usuario u) {
        return Arrays.stream(tareas, 0, contadorTareas).filter(x -> x != null && x.getUsuario().equals(u)).toArray(Tarea[]::new);
    }
}

// Clase del proyecto
public class proyectofinal {
    private ListaTareas lista;
    // Mostramos interfaz
    public proyectofinal() {
        lista = ListaTareas.cargar();
        SwingUtilities.invokeLater(this::mostrarMenuPrincipal);
    }

    //Mensaje de Bienvenida
    private void mostrarMenuPrincipal() {
        JFrame frame = new JFrame("To-Do List - Proyecto Final");
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        frame.setSize(350, 200);
        frame.setLayout(new BorderLayout());
        frame.setLocationRelativeTo(null);

        JLabel lbl = new JLabel("<html><center>Bienvenido a To-Do List<br>Seleccione una opción</center></html>", SwingConstants.CENTER);
        frame.add(lbl, BorderLayout.CENTER);

        // Se agrega un Panel con botones para "Iniciar sesión" (login) o para "Salir"
        JPanel botPanel = new JPanel();
        JButton btnLogin = new JButton("Iniciar sesión");
        JButton btnSalir = new JButton("Salir");
        botPanel.add(btnLogin);
        botPanel.add(btnSalir);
        frame.add(botPanel, BorderLayout.SOUTH);

        // Si se selecciona "Iniciar sesión", cerramos la ventana principal y accedemos con nuestros argumentos/datos
        btnLogin.addActionListener(e -> {
            frame.dispose();
            mostrarVentanaLogin();
        });

        // Si se seleccciona "Salir", la aplicación termina y los datos se guardan
        btnSalir.addActionListener(e -> {
            try { lista.guardar(); } catch (Exception ex) {}
            System.exit(0);
        });

        frame.setVisible(true);
    }

    // Ventana de iniciar sesión / login
    private void mostrarVentanaLogin() {
        JFrame frame = new JFrame("Login");
        frame.setSize(400, 220);
        frame.setLocationRelativeTo(null);
        frame.setLayout(new GridLayout(4,2,5,5));

        // configuración de los botones
        JTextField txtUser = new JTextField();
        JPasswordField txtPass = new JPasswordField();
        JButton btnAcceder = new JButton("Acceder");
        JButton btnVolver = new JButton("Volver");

        // Etiquetas de los datos para el inicio de sesión
        frame.add(new JLabel("Correo o Nickname:"));
        frame.add(txtUser);
        frame.add(new JLabel("Contraseña:"));
        frame.add(txtPass);
        frame.add(btnAcceder);
        frame.add(btnVolver);

        // Accedemos; revisamos los datos y actúa según el tipo de usuario
        btnAcceder.addActionListener(e -> {
            String userInput = txtUser.getText().trim();
            String pass = new String(txtPass.getPassword());
            if (userInput.isEmpty() || pass.isEmpty()) {
                JOptionPane.showMessageDialog(frame, "Ingrese credenciales.");
                return;
            }
            Usuario u = lista.buscarPorNicknameOEmail(userInput);
            if (u == null || !u.getPassword().equals(pass)) {
                JOptionPane.showMessageDialog(frame, "Credenciales incorrectas.");
                return;
            }
            frame.dispose();
            if (u instanceof Administrador) mostrarMenuAdministrador(u);
            else if (u instanceof Desarrollador) mostrarMenuDesarrollador(u);
            else mostrarMenuInvitado(u);
        });

        // Botón para cerrar la ventana de iniciar sesión (login) y muestra el menú principal
        btnVolver.addActionListener(e -> {
            frame.dispose();
            mostrarMenuPrincipal();
        });

        frame.setVisible(true);
    }

    // Menú de administrador
    private void mostrarMenuAdministrador(Usuario admin) {
        JFrame frame = new JFrame("Administrador: " + admin.getNickname());
        frame.setSize(600, 450);
        frame.setLocationRelativeTo(null);
        frame.setLayout(new BorderLayout());

        // Se muestran los botones para la acción deseada
        JPanel top = new JPanel();
        JButton btnAgregarUsuario = new JButton("Agregar Usuario");
        JButton btnCrearTarea = new JButton("Crear Tarea");
        JButton btnVerTodas = new JButton("Ver Todas las Tareas");
        JButton btnFiltrar = new JButton("Filtrar");
        JButton btnSalir = new JButton("Cerrar sesión");
        top.add(btnAgregarUsuario);
        top.add(btnCrearTarea);
        top.add(btnVerTodas);
        top.add(btnFiltrar);
        top.add(btnSalir);

        frame.add(top, BorderLayout.NORTH);

        // Lista de tareas
        DefaultListModel<String> listModel = new DefaultListModel<>();
        JList<String> listaVisual = new JList<>(listModel);
        JScrollPane scroll = new JScrollPane(listaVisual);
        frame.add(scroll, BorderLayout.CENTER);

        // Se muestran botones para actualizar o eliminar una determinada tarea
        JPanel bottom = new JPanel();
        JButton btnActualizar = new JButton("Actualizar Tarea Seleccionada");
        JButton btnEliminar = new JButton("Eliminar Tarea Seleccionada");
        bottom.add(btnActualizar);
        bottom.add(btnEliminar);
        frame.add(bottom, BorderLayout.SOUTH);

        // Se actualiza la lista de tareas
        refrescarListaVisual(listaVisual, lista.obtenerTodas());

        btnAgregarUsuario.addActionListener(e -> dialogAgregarUsuario(frame)); // Agregamos usuario
        btnCrearTarea.addActionListener(e -> dialogCrearTareaPara(frame, null)); // Ventana para crear una tarea 
        btnVerTodas.addActionListener(e -> refrescarListaVisual(listaVisual, lista.obtenerTodas())); // Mostramos las tareas
        btnFiltrar.addActionListener(e -> dialogFiltrar(frame, listaVisual, true)); // Se pueden filtrar las tareas
        btnEliminar.addActionListener(e -> { // Elimina tarea seleccionada
            String sel = listaVisual.getSelectedValue();
            if (sel == null) { JOptionPane.showMessageDialog(frame, "Seleccione una tarea."); return; }
            int id = extraerIdDeLinea(sel);
            int confirm = JOptionPane.showConfirmDialog(frame, "Eliminar tarea " + id + " ?","Confirmar", JOptionPane.YES_NO_OPTION);
            if (confirm == JOptionPane.YES_OPTION) {
                try {
                    lista.eliminarTarea(id);
                    refrescarListaVisual(listaVisual, lista.obtenerTodas());
                    JOptionPane.showMessageDialog(frame, "Tarea eliminada.");
                } catch (Exception ex) {
                    JOptionPane.showMessageDialog(frame, "Error: " + ex.getMessage());
                }
            }
        });

        // Actualizamos tarea con este botón:
        btnActualizar.addActionListener(e -> {
            String sel = listaVisual.getSelectedValue(); // Una determinada tarea
            if (sel == null) { JOptionPane.showMessageDialog(frame, "Seleccione una tarea."); return; }
            int id = extraerIdDeLinea(sel); // ID de línea
            Tarea t = lista.buscarTareaPorId(id); // Se busca la tarea según su ID
            if (t == null) { JOptionPane.showMessageDialog(frame, "Tarea no encontrada."); return; }
            dialogActualizarTarea(frame, t, true);
            refrescarListaVisual(listaVisual, lista.obtenerTodas()); // Actualización de la lista
        });

        // Botón para Cerrar sesión
        btnSalir.addActionListener(e -> {
            frame.dispose();
            mostrarMenuPrincipal(); // Regresamos al menú principal
        });

        frame.setVisible(true);
    }

    // Menú del desarrollador
    private void mostrarMenuDesarrollador(Usuario dev) {
        JFrame frame = new JFrame("Desarrollador: " + dev.getNickname());
        frame.setSize(600, 450);
        frame.setLocationRelativeTo(null);
        frame.setLayout(new BorderLayout());

        // Panel con botones para el desarrollador
        JPanel top = new JPanel();
        JButton btnCrear = new JButton("Crear Tarea (para mí)");
        JButton btnVer = new JButton("Ver Mis Tareas");
        JButton btnFiltrar = new JButton("Filtrar mis tareas");
        JButton btnSalir = new JButton("Cerrar sesión");
        top.add(btnCrear);
        top.add(btnVer);
        top.add(btnFiltrar);
        top.add(btnSalir);

        frame.add(top, BorderLayout.NORTH);

        // Lista de tareas del desarrollador
        DefaultListModel<String> listModel = new DefaultListModel<>();
        JList<String> listaVisual = new JList<>(listModel);
        JScrollPane scroll = new JScrollPane(listaVisual);
        frame.add(scroll, BorderLayout.CENTER);

        // Botón para actualizar la determinada tarea
        JPanel bottom = new JPanel();
        JButton btnActualizar = new JButton("Actualizar Tarea Seleccionada");
        bottom.add(btnActualizar);
        frame.add(bottom, BorderLayout.SOUTH);

        // Lista con tareas al desarrollador
        refrescarListaVisual(listaVisual, lista.obtenerPorUsuario(dev));

        // construimos un botón para "CrearTarea" y actualizar
        btnCrear.addActionListener(e -> {
            dialogCrearTareaPara(frame, dev);
            refrescarListaVisual(listaVisual, lista.obtenerPorUsuario(dev));
        });

        // Botón para el desarrollador de para ver las tareas
        btnVer.addActionListener(e -> refrescarListaVisual(listaVisual, lista.obtenerPorUsuario(dev)));

        // Botón para filtrar Tareas para el desarrollador
        btnFiltrar.addActionListener(e -> dialogFiltrar(frame, listaVisual, false));

        // Botón para actualizar una determinada tarea según su propietario y el usuario actual
        btnActualizar.addActionListener(e -> {
            String sel = listaVisual.getSelectedValue(); // Se obtiene la tarea que se seleccione
            if (sel == null) { JOptionPane.showMessageDialog(frame, "Seleccione una tarea."); return; }
            int id = extraerIdDeLinea(sel); // ID de la linea
            Tarea t = lista.buscarTareaPorId(id); // Busca la tarea
            if (t == null) { JOptionPane.showMessageDialog(frame, "Tarea no encontrada."); return; }
            if (!t.getUsuario().equals(dev)) { JOptionPane.showMessageDialog(frame, "Solo puede actualizar sus propias tareas."); return; }
            dialogActualizarTarea(frame, t, false); // Actualización de las propias tareas
            refrescarListaVisual(listaVisual, lista.obtenerPorUsuario(dev));
        });

        // Botón para cerrar sesión
        btnSalir.addActionListener(e -> {
            frame.dispose();
            mostrarMenuPrincipal();
        });

        frame.setVisible(true);
    }

    // Menú del invitado
    private void mostrarMenuInvitado(Usuario guest) {
        JFrame frame = new JFrame("Invitado: " + guest.getNickname());
        frame.setSize(600, 450);
        frame.setLocationRelativeTo(null);
        frame.setLayout(new BorderLayout());

        // Opciones limitadas para el invitado
        JPanel top = new JPanel();
        JButton btnVer = new JButton("Ver Todas las Tareas (lectura)");
        JButton btnFiltrar = new JButton("Filtrar");
        JButton btnSalir = new JButton("Cerrar sesión");
        top.add(btnVer);
        top.add(btnFiltrar);
        top.add(btnSalir);

        frame.add(top, BorderLayout.NORTH);

        // Lista de todas las tareas
        DefaultListModel<String> listModel = new DefaultListModel<>();
        JList<String> listaVisual = new JList<>(listModel);
        JScrollPane scroll = new JScrollPane(listaVisual);
        frame.add(scroll, BorderLayout.CENTER);

        // Cargamos la lista de todas las tareas
        refrescarListaVisual(listaVisual, lista.obtenerTodas());

        // Botones para el invitado
        btnVer.addActionListener(e -> refrescarListaVisual(listaVisual, lista.obtenerTodas()));
        btnFiltrar.addActionListener(e -> dialogFiltrar(frame, listaVisual, true));
        btnSalir.addActionListener(e -> {
            frame.dispose();
            mostrarMenuPrincipal();
        });

        frame.setVisible(true);
    }

    // Se agrega un nuevo usuario con una ventana/panel
    private void dialogAgregarUsuario(Component parent) {
        JDialog dialog = new JDialog((Frame)null,"Agregar Usuario",true);
        dialog.setSize(400,350);
        dialog.setLocationRelativeTo(parent);
        dialog.setLayout(new GridLayout(7,2,5,5));

        // Campos para los datos
        JTextField txtNombre = new JTextField();
        JTextField txtEmail = new JTextField();
        JTextField txtNick = new JTextField();
        JPasswordField txtPass = new JPasswordField();
        JComboBox<String> cbTipo = new JComboBox<>(new String[]{"Administrador","Desarrollador","Invitado"});
        JButton btnCrear = new JButton("Crear");
        JButton btnCancelar = new JButton("Cancelar");

        // Etiquetas para los datos del usuario
        dialog.add(new JLabel("Nombre:")); dialog.add(txtNombre);
        dialog.add(new JLabel("Correo:")); dialog.add(txtEmail);
        dialog.add(new JLabel("Nickname:")); dialog.add(txtNick);
        dialog.add(new JLabel("Contraseña:")); dialog.add(txtPass);
        dialog.add(new JLabel("Tipo de usuario:")); dialog.add(cbTipo);
        dialog.add(btnCrear); dialog.add(btnCancelar);

        // Hacemos un nuevo Botón, "Crear"; verifica los datos y crea un Usuario para agregarlo a la lista
        btnCrear.addActionListener(e -> {
            try {
                String nombre = txtNombre.getText().trim();
                String email = txtEmail.getText().trim();
                String nick = txtNick.getText().trim();
                String pass = new String(txtPass.getPassword()).trim();
                String tipo = (String)cbTipo.getSelectedItem();
                // Revisamos si hay campos vacíos
                if (nombre.isEmpty() || email.isEmpty() || nick.isEmpty() || pass.isEmpty()) {
                    JOptionPane.showMessageDialog(dialog, "Complete todos los campos.");
                    return;
                }
                // Obtenemos un nuevo ID para crear un usuario según el tipo que sea seleccionado
                int id = lista.nextUserId();
                Usuario u;
                switch (tipo) {
                    case "Administrador": u = new Administrador(id, nombre, nick, email, pass); break;
                    case "Desarrollador": u = new Desarrollador(id, nombre, nick, email, pass); break;
                    default: u = new Invitado(id, nombre, nick, email, pass); break;
                }
                // Se agrega usuario a la lista
                lista.agregarUsuario(u);
                JOptionPane.showMessageDialog(dialog, "Usuario creado. ID: " + id);
                dialog.dispose();
            } catch (Exception ex) {
                // Error por si la información del nickname o email son incorrectos
                JOptionPane.showMessageDialog(dialog, "Error: " + ex.getMessage());
            }
        });

        // Botón para "Cancelar"
        btnCancelar.addActionListener(e -> dialog.dispose());
        dialog.setVisible(true);
    }

    // Panel/diálogo para una nueva tarea según un determinado usuario
    private void dialogCrearTareaPara(Component parent, Usuario forUser) {
        JDialog dialog = new JDialog((Frame)null,"Crear Tarea",true);
        dialog.setSize(450,350);
        dialog.setLocationRelativeTo(parent);
        dialog.setLayout(new GridLayout(7,2,5,5));

        // Descripción de la tarea con Scroll
        JTextArea txtDesc = new JTextArea();
        JScrollPane spDesc = new JScrollPane(txtDesc);

        // Fecha de inicio y final estimadas con campos de texto
        JTextField txtFei = new JTextField("YYYY-MM-DD");
        JTextField txtFef = new JTextField("YYYY-MM-DD");

        // Si no se recibe usuario, se muestran los usuarios disponibles en una lista
        final JComboBox<String>[] cbUsuarioHolder = new JComboBox[1];
        if (forUser == null) {
            String[] usuariosStr = Arrays.stream(lista.usuarios, 0, lista.contadorUsuarios)
                    .filter(x -> x != null).map(x -> x.getId() + " - " + x.getNickname()).toArray(String[]::new);
            cbUsuarioHolder[0] = new JComboBox<>(usuariosStr);
        }

        // Botones para crear un nuevo usuario o para cancelar acción y cerrar ventana
        JButton btnCrear = new JButton("Crear");
        JButton btnCancelar = new JButton("Cancelar");

        // Etiquetas al panel/diálogo
        dialog.add(new JLabel("Descripción:")); dialog.add(spDesc);
        dialog.add(new JLabel("Fecha estimada inicio (YYYY-MM-DD):")); dialog.add(txtFei);
        dialog.add(new JLabel("Fecha estimada final (YYYY-MM-DD):")); dialog.add(txtFef);
        if (forUser == null) { dialog.add(new JLabel("Usuario:")); dialog.add(cbUsuarioHolder[0]); }
        dialog.add(btnCrear); dialog.add(btnCancelar);

        JTextField finalTxtFei = txtFei;
        JTextField finalTxtFef = txtFef;

        // Botón Crear; lo que hace es verificar los datos y crear una tarea
        btnCrear.addActionListener(e -> {
            try {
                String desc = txtDesc.getText().trim(); // Validamos información
                if (desc.isEmpty()) { JOptionPane.showMessageDialog(dialog,"Ingrese descripción."); return; }
                // Convertimos fechas que están en texto a  LocalDate
                LocalDate fei = LocalDate.parse(finalTxtFei.getText().trim());
                LocalDate fef = LocalDate.parse(finalTxtFef.getText().trim());
                // Se elige el usuario que tendrá la tarea con forUser
                Usuario target;
                if (forUser != null) target = forUser;
                else {
                    String sel = (String) cbUsuarioHolder[0].getSelectedItem();
                    int uid = Integer.parseInt(sel.split(" - ")[0].trim());
                    target = lista.buscarPorId(uid);
                    if (target == null) throw new Exception("Usuario seleccionado no existe.");
                }
                // Creamos tarea con ID y se agrega a la lista
                int id = lista.nextTareaId();
                Tarea t = new Tarea(id, target, desc, fei, fef);
                lista.agregarTarea(t);
                JOptionPane.showMessageDialog(dialog, "Tarea creada. ID: " + id);
                dialog.dispose(); // cerramos diálogo
            } catch (DateTimeParseException dt) {
                // en caso de tener errores, se trabaja con:
                JOptionPane.showMessageDialog(dialog, "Formato de fecha inválido. Use YYYY-MM-DD.");
            } catch (Exception ex) {
                // Regresa excepciones como errores
                JOptionPane.showMessageDialog(dialog, "Error: " + ex.getMessage());
            }
        });

        // Creamos "Cancelar" para cerrar la ventana
        btnCancelar.addActionListener(e -> dialog.dispose());
        dialog.setVisible(true);
    }

    // Filtramos tareas en la lista
    private void dialogFiltrar(Component parent, JList<String> listaVisual, boolean permitirFiltrarPorUsuario) {
        JDialog dialog = new JDialog((Frame)null,"Filtrar Tareas",true);
        dialog.setSize(350,200);
        dialog.setLocationRelativeTo(parent);
        dialog.setLayout(new GridLayout(4,2,5,5));

        // Con Combobox seleccionamos el estado de la tarea
        JComboBox<String> cbEstado = new JComboBox<>(new String[]{"Todos","PENDIENTE","EN_CURSO","COMPLETADA"});
        // Con Combobox seleccionamos usuario por filtración de los mismos
        final JComboBox<String>[] cbUsuarioHolder = new JComboBox[1];
        if (permitirFiltrarPorUsuario) {
            String[] usuariosStr = Arrays.stream(lista.usuarios, 0, lista.contadorUsuarios)
                    .filter(x -> x != null).map(x -> x.getId() + " - " + x.getNickname()).toArray(String[]::new);
            cbUsuarioHolder[0] = new JComboBox<>();
            cbUsuarioHolder[0].addItem("Todos"); // Se puede no filtrar por usuario
            for (String s : usuariosStr) cbUsuarioHolder[0].addItem(s);
        }

        // Botones para aplicar cambios o cerrar el diálogo
        JButton btnAplicar = new JButton("Aplicar");
        JButton btnCerrar = new JButton("Cerrar");

        // Componentes al panel/ventana
        dialog.add(new JLabel("Estado:")); dialog.add(cbEstado);
        if (permitirFiltrarPorUsuario) { dialog.add(new JLabel("Usuario:")); dialog.add(cbUsuarioHolder[0]); }
        dialog.add(btnAplicar); dialog.add(btnCerrar);

        // Botón de Aplicar; actualización de la lista según estado y usuario por medio de un filtración de los mismos
        btnAplicar.addActionListener(e -> {
            String estado = (String) cbEstado.getSelectedItem();
            String usuarioSel = (cbUsuarioHolder[0] != null) ? (String) cbUsuarioHolder[0].getSelectedItem() : "Todos";
            Tarea[] resultado = lista.obtenerTodas();

            // Filtramos tareas según el estado y el usuario seleccionado si se selccionó algo distinto a "Todos"
            if (!estado.equals("Todos")) {
                Tarea.Estado est = Tarea.Estado.valueOf(estado);
                resultado = Arrays.stream(resultado).filter(x -> x.getEstado() == est).toArray(Tarea[]::new);
            }
            // Filtramos tares por usuario si no se seleccionó "Todos"
            if (cbUsuarioHolder[0] != null && usuarioSel != null && !usuarioSel.equals("Todos")) {
                int uid = Integer.parseInt(usuarioSel.split(" - ")[0].trim());
                Usuario u = lista.buscarPorId(uid);
                if (u != null) resultado = Arrays.stream(resultado).filter(x -> x.getUsuario().equals(u)).toArray(Tarea[]::new);
            }
            // Actualización de la lista visual según las filtraciones
            refrescarListaVisual(listaVisual, resultado);
            dialog.dispose(); // Cerramos ventana/diálogo
        });

        btnCerrar.addActionListener(e -> dialog.dispose());
        dialog.setVisible(true); // Mostramos diálogo
    }

    // Diálogo para poder actualizar los datos de una determinada tarea
    private void dialogActualizarTarea(Component parent, Tarea t, boolean adminPuedeCambiarUsuario) {
        JDialog dialog = new JDialog((Frame)null,"Actualizar Tarea ID " + t.getId(),true);
        dialog.setSize(450,420);
        dialog.setLocationRelativeTo(parent);
        dialog.setLayout(new GridLayout(9,2,5,5)); // Componentes para los diferentes atributos de las tareas

        // Agregamos opción para editar los atributos de las tareas
        JLabel lblId = new JLabel(String.valueOf(t.getId())); //ID de la tarea
        JTextField txtDesc = new JTextField(t.getDescripcion()); // Aquí se puede editar la descripción
        JComboBox<String> cbEstado = new JComboBox<>(new String[]{"PENDIENTE","EN_CURSO","COMPLETADA"}); // Estados de la tarea
        cbEstado.setSelectedItem(t.getEstado().name()); // Selección del estado de la tarea
        JTextField txtFei = new JTextField(t.getFechaEstimadaInicio() == null ? "" : t.getFechaEstimadaInicio().toString()); // Fechas de inicio y final
        JTextField txtFef = new JTextField(t.getFechaEstimadaFinal() == null ? "" : t.getFechaEstimadaFinal().toString());
        // Con Combobox se puede seleccionar algún usuario
        final JComboBox<String>[] cbUsuarioHolder = new JComboBox[1];
        if (adminPuedeCambiarUsuario) {
            String[] usuariosStr = Arrays.stream(lista.usuarios, 0, lista.contadorUsuarios)
                    .filter(x -> x != null).map(x -> x.getId() + " - " + x.getNickname()).toArray(String[]::new);
            cbUsuarioHolder[0] = new JComboBox<>(usuariosStr);
            // Se selecciona el usuario para la tarea
            for (int i = 0; i < cbUsuarioHolder[0].getItemCount(); i++) {
                if (cbUsuarioHolder[0].getItemAt(i).startsWith(String.valueOf(t.getUsuario().getId()))) cbUsuarioHolder[0].setSelectedIndex(i);
            }
        }

        JButton btnGuardar = new JButton("Guardar"); // Guardamos
        JButton btnCancelar = new JButton("Cancelar"); // Cerramos sin cambios

        // Componentes del diálogo
        dialog.add(new JLabel("ID:")); dialog.add(lblId);
        dialog.add(new JLabel("Descripción:")); dialog.add(txtDesc);
        dialog.add(new JLabel("Estado:")); dialog.add(cbEstado);
        dialog.add(new JLabel("Fecha estimada inicio (YYYY-MM-DD):")); dialog.add(txtFei);
        dialog.add(new JLabel("Fecha estimada final (YYYY-MM-DD):")); dialog.add(txtFef);
        if (adminPuedeCambiarUsuario) { dialog.add(new JLabel("Usuario:")); dialog.add(cbUsuarioHolder[0]); }
        dialog.add(btnGuardar); dialog.add(btnCancelar);

        // Botón para guardar
        btnGuardar.addActionListener(e -> {
            try {
                String nd = txtDesc.getText().trim();
                if (nd.isEmpty()) throw new Exception("Descripción no puede quedar vacía.");
                t.setDescripcion(nd); // Actualizamos la descripción

                String sFei = txtFei.getText().trim();
                String sFef = txtFef.getText().trim();
                if (!sFei.isEmpty()) {
                    LocalDate fei = LocalDate.parse(sFei); // Análisis de la fecha de inicio y actualización de la misma
                    t.setFechaEstimadaInicio(fei);
                }
                if (!sFef.isEmpty()) {
                    LocalDate fef = LocalDate.parse(sFef); // Análisis de la fecha final y actualización de la misma
                    t.setFechaEstimadaFinal(fef);
                }

                // Actualización del usuario en caso de un cambio del mismo (desde administrador)
                if (cbUsuarioHolder[0] != null) {
                    String sel = (String) cbUsuarioHolder[0].getSelectedItem();
                    int uid = Integer.parseInt(sel.split(" - ")[0].trim());
                    Usuario u = lista.buscarPorId(uid);
                    if (u == null) throw new Exception("Usuario seleccionado no existe.");
                    t.setUsuario(u);
                }

                // Información del estado seleccionado para ver si cambió; en dado caso, se actualiza
                String nuevoEstado = (String) cbEstado.getSelectedItem();
                if (!t.getEstado().name().equals(nuevoEstado)) {
                    Tarea.Estado est = Tarea.Estado.valueOf(nuevoEstado);
                    t.setEstadoDirecto(est); // se actualiza el estado de la tarea
                }

                // Guardamos cambios y se notifica al usuario
                lista.guardar();
                JOptionPane.showMessageDialog(dialog, "Tarea actualizada.");
                dialog.dispose(); // Cerramos el diálogo
            } catch (DateTimeParseException dt) { //Errores en el formato de la fecha
                JOptionPane.showMessageDialog(dialog, "Formato de fecha inválido. Use YYYY-MM-DD.");
            } catch (Exception ex) { // Errores en la actualización de la tarea
                JOptionPane.showMessageDialog(dialog, "Error: " + ex.getMessage());
            }
        });

        // Botón para cerrar el diálogo
        btnCancelar.addActionListener(e -> dialog.dispose());
        dialog.setVisible(true);
    }
    // Actualización de la lista según las tareas dadas
    private void refrescarListaVisual(JList<String> jlist, Tarea[] arr) {
        DefaultListModel<String> model = new DefaultListModel<>();
        Tarea[] copia = Arrays.copyOf(arr, arr.length); // Con esta copia no se modifica la lista original
        Arrays.sort(copia, Comparator.comparingInt(Tarea::getId));
        for (Tarea t : copia) { // Se agregan las tareas al modelo
            model.addElement(t.toString());
        }
        jlist.setModel(model);
    }

    // Extraemos el ID de línea de texto
    private int extraerIdDeLinea(String linea) {
        try {
            int start = linea.indexOf("T[");
            int end = linea.indexOf("]");
            if (start >= 0 && end > start) {
                String num = linea.substring(start+2, end);
                return Integer.parseInt(num); // Análisis del número encontrado para pasarlo a entero
            } else {
                String digits = linea.replaceAll("[^0-9]", " "); // Tomamos el primer número
                String[] parts = digits.trim().split("\\s+");
                return Integer.parseInt(parts[0]);
            }
        } catch (Exception e) {
            return -1; // El -1 indica que no se puede obtener el ID
        }
    }
    // Se ejecuta la aplicación
    public static void main(String[] args) {
        try { UIManager.setLookAndFeel(UIManager.getSystemLookAndFeelClassName()); } catch (Exception e) {}
        new proyectofinal(); // Se abre e inicia la interfaz
    }
}

