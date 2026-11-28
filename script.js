// Variables globales
let carrito = JSON.parse(localStorage.getItem('carrito')) || [];

// Elementos del DOM
const productosContainer = document.getElementById('productos-container');
const carritoItems = document.getElementById('carrito-items');
const carritoTotal = document.getElementById('carrito-total');
const cartCount = document.getElementById('cart-count');
const formContacto = document.getElementById('form-contacto');
const mensajeFormulario = document.getElementById('mensaje-formulario');

// Cargar productos al iniciar la página
document.addEventListener('DOMContentLoaded', () => {
  cargarProductos();
  actualizarCarrito();
});

// Función para cargar productos desde la API
async function cargarProductos() {
  try {
    const respuesta = await fetch('https://fakestoreapi.com/products?limit=8');
    const productos = await respuesta.json();
    
    productosContainer.innerHTML = ''; // Limpiar "Cargando..."
    
    productos.forEach(producto => {
      const card = document.createElement('div');
      card.className = 'producto-card';
      card.innerHTML = `
        <img src="${producto.image}" alt="${producto.title}">
        <h3>${producto.title.substring(0, 40)}...</h3>
        <p>$${producto.price}</p>
        <button onclick="agregarAlCarrito(${producto.id}, '${producto.title.replace(/'/g, "\\'")}', ${producto.price})">
          Agregar al carrito
        </button>
      `;
      productosContainer.appendChild(card);
    });
  } catch (error) {
    productosContainer.innerHTML = '<p>Error al cargar los productos. Intenta de nuevo más tarde.</p>';
    console.error(error);
  }
}

// Agregar producto al carrito
function agregarAlCarrito(id, titulo, precio) {
  const productoExistente = carrito.find(item => item.id === id);
  
  if (productoExistente) {
    productoExistente.cantidad += 1;
  } else {
    carrito.push({
      id: id,
      titulo: titulo,
      precio: precio,
      cantidad: 1
    });
  }
  
  guardarCarrito();
  actualizarCarrito();
  alert('Producto agregado al carrito');
}

// Actualizar visualización del carrito
function actualizarCarrito() {
  // Contador
  const totalItems = carrito.reduce((sum, item) => sum + item.cantidad, 0);
  cartCount.textContent = totalItems;
  
  // Lista de productos
  if (carrito.length === 0) {
    carritoItems.innerHTML = '<p>El carrito está vacío.</p>';
    carritoTotal.textContent = '0.00';
    return;
  }
  
  carritoItems.innerHTML = '';
  let total = 0;
  
  carrito.forEach((item, index) => {
    const subtotal = item.precio * item.cantidad;
    total += subtotal;
    
    const div = document.createElement('div');
    div.className = 'carrito-item';
    div.innerHTML = `
      <span>${item.titulo.substring(0, 30)}... (x${item.cantidad})</span>
      <span>$${subtotal.toFixed(2)}</span>
      <div>
        <button onclick="cambiarCantidad(${index}, 1)">+</button>
        <button onclick="cambiarCantidad(${index}, -1)">-</button>
        <button onclick="eliminarDelCarrito(${index})">Eliminar</button>
      </div>
    `;
    carritoItems.appendChild(div);
  });
  
  carritoTotal.textContent = total.toFixed(2);
}

// Cambiar cantidad
function cambiarCantidad(index, cambio) {
  carrito[index].cantidad += cambio;
  
  if (carrito[index].cantidad <= 0) {
    carrito.splice(index, 1);
  }
  
  guardarCarrito();
  actualizarCarrito();
}

// Eliminar del carrito
function eliminarDelCarrito(index) {
  carrito.splice(index, 1);
  guardarCarrito();
  actualizarCarrito();
}

// Guardar en localStorage
function guardarCarrito() {
  localStorage.setItem('carrito', JSON.stringify(carrito));
}

// Validación del formulario
formContacto.addEventListener('submit', function(e) {
  e.preventDefault();
  
  const nombre = document.getElementById('nombre').value.trim();
  const email = document.getElementById('email').value.trim();
  const mensaje = document.getElementById('mensaje').value.trim();
  
  if (nombre === '' || email === '' || mensaje === '') {
    mensajeFormulario.textContent = 'Por favor completa todos los campos.';
    mensajeFormulario.style.color = 'red';
    return;
  }
  
  // Validación simple de email
  if (!email.includes('@')) {
    mensajeFormulario.textContent = 'Por favor ingresa un correo válido.';
    mensajeFormulario.style.color = 'red';
    return;
  }
  
  // Si pasa la validación, se envía (Formspree lo maneja)
  mensajeFormulario.textContent = '¡Mensaje enviado correctamente!';
  mensajeFormulario.style.color = 'green';
  formContacto.reset();
  
  // Nota: En un proyecto real, aquí se enviaría el formulario
  // this.submit(); // descomentar si quieres el envío real
});
