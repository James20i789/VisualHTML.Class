const formulario = document.getElementById('formulario-login');
const tableBody = document.querySelector('#tabla-usuarios tbody');
formulario.addEventListener('submit', function(event){
    event.preventDefault(); // Evita el envío del formulario

// CAPTURAR LOS VALORES
const email = document.getElementById('email').value;
const clave = document.getElementById('clave').value;
    
const usuariosvalid = "admi@gmail.com";
const clavevalid = "admin12345";

if(email === usuariosvalid && clave === clavevalid){
    alert('Inicio de sesión exitoso.');
    window.location.href = "index.html";
    // Aquí puedes redirigir al usuario a otra página o realizar otras acciones
} else {
    alert('Credenciales incorrectas.');
}

}
);