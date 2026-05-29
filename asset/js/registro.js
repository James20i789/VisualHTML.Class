const formulario = document.getElementById('registro-form');
const tableBody = document.querySelector('#tabla-usuarios tbody');
formulario.addEventListener('submit', function(event){
    event.preventDefault(); // Evita el envío del formulario

// CAPTURAR LOS VALORES
const nombre = document.getElementById('nombre').value;
const email = document.getElementById('email').value;
const celular = document.getElementById('celular').value;
const clave = document.getElementById('clave').value;

// VALIDAR CAMPOS VACÍOS - TABLA
if(validarCampos(nombre, email, celular, clave)){
    // console.log("data", nombre, email, celular, clave);
    addrow(nombre, email, celular, clave);
    // RESETEAR EL FORMULARIO
    formulario.reset();
}
});
// FUNCIONES D€AYUDAR EN EL PROCESO DE REGISTRO
function validarCampos(nombre, email, celular, clave){
    // Lógica de validación
    if(nombre === "" || email === "" || celular === "" || clave === ""){
        alert('Por favor, complete todos los campos.');
        return false;
    }
    return true;
}

function addrow(nombre, email, celular, clave){
    const newRow = document.createElement('tr');
    newRow.innerHTML = `
        <td>${nombre}</td>
        <td>${email}</td>
        <td>${celular}</td>
        <td>${clave}</td>
    `;
    tableBody.appendChild(newRow);
}