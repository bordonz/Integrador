const fileInput = document.getElementById('img');

const errores = document.getElementById('errores');
const contenedorImgs = document.getElementById('imgsBase64');
const contenedorPreviews = document.getElementById('imgsPreview');

const form = document.querySelector('.form-publicacion');

const arregloImgs = [];


form.addEventListener('submit', (e) => {
  e.preventDefault();

  // Recolectar etiquetas dinámicas
 const etiquetasInputs = document.querySelectorAll('input[name="etiquetas[]"]');
const etiquetas = Array.from(etiquetasInputs)
                       .map(input => input.value.trim())
                       .filter(v => v !== "");


  const bodyToSend = {
    imgs: arregloImgs,
    fecha: new Date().toLocaleTimeString(),
    titulo: document.getElementById('titulo').value,
    descripcion: document.getElementById('descripcion').value,
    etiquetas
  }
  fetch(form.action, {
    method: 'post',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(bodyToSend)
  }).then(() => {
    //redirigir a GET /gallery
    window.location.assign('/galeria')
  }).catch((err) => {
    console.log(err)
  })
})

fileInput.addEventListener('change', (e) => {

  const file = e.target.files[0];
  console.log(e.target.files);

  for(let i=0; i<e.target.files.length; i++){
    const file = e.target.files[i]
    const resultado = validarFile(file);
    if(!resultado){
      const li = document.createElement('li');
      li.innerText = `Error imagen ${file.name}`;
      errores.appendChild(li)
      continue;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const imagen = {
        src: reader.result,
        name: file.name,
        licencia: null,
        marcaAgua: ''
      }

      arregloImgs.push(imagen)

      // const textArea = document.createElement('textarea');
      // textArea.hidden = true;
      // textArea.value = reader.result;
      // textArea.name = `imgsBase64-${i}`
      // contenedorImgs.appendChild(textArea);

      createImgPreview(reader.result, imagen);   
    };
    reader.readAsDataURL(file);
  }
});

function createImgPreview(value, imagen) {
  const imgPreview = document.createElement('img');
  imgPreview.src = value;
  imgPreview.style.width = '450px';

  const card = document.createElement('div');
  card.className = 'preview-card';
  
  const btnCopy = document.createElement('button');
  btnCopy.type = 'button';
  btnCopy.textContent = 'Con copyright';

  const btnSinCopy = document.createElement('button');
  btnSinCopy.type = 'button';
  btnSinCopy.textContent = 'Sin copyright';

  const inputCopy = document.createElement('input');
  inputCopy.type = 'text';
  inputCopy.placeholder = 'Marca de agua';
  inputCopy.disabled = true;

  btnCopy.addEventListener('click', () => {
    inputCopy.disabled = false;
    if (imagen) {
      imagen.licencia = 'con_copyright'
    }
  });

  btnSinCopy.addEventListener('click', () => {
    inputCopy.value = '';
    inputCopy.disabled = true;
    if (imagen) {
      imagen.licencia = 'sin_copyright';
      imagen.marcaAgua = '';
    }
  });

  inputCopy.addEventListener('input', () => {
    if (imagen) imagen.marcaAgua = inputCopy.value;
  });
  
  card.append(imgPreview, btnCopy, btnSinCopy, inputCopy)
  contenedorPreviews.appendChild(card);
}

function validarFile(file) {
  if (!file) return false;

  if(file.size > 3000000){
    console.error('No podes subir mas de 3mb')
    return false;
  }

  return true;
}

//- Manejo de etiquetas dinámicas 
document.addEventListener('DOMContentLoaded', () => {
  const addBtn = document.getElementById('add-etiqueta');
  if (addBtn) {
    addBtn.addEventListener('click', () => {
      const container = document.getElementById('etiquetas-container');
      if (container) {
        const input = document.createElement('input');
        input.type = 'text';
        input.name = 'etiquetas[]';
        input.placeholder = 'Nueva etiqueta';
        container.appendChild(input);
      }
    });
  }
});
 
