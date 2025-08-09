// Clase que implementa un sistema de drag and drop manual para una lista
class DragList {
    // Constructor: recibe el selector de la lista y el selector de los ítems (por defecto <li>)
    constructor(list_selector, items_selector = 'li') {
        // Guardamos el elemento UL o lista que vamos a manejar
        this.list = document.querySelector(list_selector);
        // Selector para identificar los elementos arrastrables dentro de la lista
        this.items_selector = items_selector;

        // Referencia al elemento que estamos arrastrando actualmente (null si no hay drag)
        this.draggedItem = null;

        // Elemento "placeholder" que indica visualmente dónde se soltará el ítem
        const firstItem = this.list.querySelector(this.items_selector);
        // Si no hay ítems, creamos un placeholder vacío
        this.placeholder = document.createElement(firstItem ? firstItem.tagName : 'div');
        // Añadimos las clases necesarias para el estilo
        this.placeholder.classList.add('card', 'fake');


        // Offset X/Y del puntero respecto a la esquina superior izquierda del elemento
        // Se debe calcular para que el elemento siga el puntero manteniendo el mismo punto de agarre
        this.offsetX = 0;
        this.offsetY = 0;

        // Altura del placeholder (se debe calcular al iniciar el drag)
        this.placeholderHeight = 0;

        // Llamamos al método que enlaza todos los eventos necesarios
        this.bindEvents();
    }

    // Vincula eventos a la lista y al documento
    bindEvents() {
        // Detectar inicio de arrastre
        this.list.addEventListener('mousedown', (e) => this.onMouseDown(e));
        // Detectar movimiento mientras arrastramos
        this.list.addEventListener('mousemove', (e) => this.onMouseMove(e));
        // Detectar cuando se suelta el elemento
        this.list.addEventListener('mouseup', (e) => this.onMouseUp(e));
    }

    // Se ejecuta cuando se presiona el mouse sobre un ítem
    onMouseDown(e) {
        // Buscar el elemento <li> más cercano al objetivo del click
        const item = e.target.closest(this.items_selector);
        // Sale si no se hizo click en un ítem, salir
        if (!item) return;

        // Evita que el texto se seleccione mientras se arrastra
        e.preventDefault();

        // Guardar el elemento que vamos a arrastrar
        this.draggedItem = item;

        // Obtener dimensiones y posición del ítem
        const rect = item.getBoundingClientRect();
        console.log(rect);
        console.log("X:" + e.clientX, "Y:" + e.clientY);

        // Guardar la diferencia entre el click y el borde izquierdo del ítem
        this.offsetX = e.clientX - rect.left;
        console.log("Offset X:" + this.offsetX);
        // Guardar la diferencia entre el click y el borde superior del ítem
        this.offsetY = e.clientY - rect.top;
        console.log("Offset Y:" + this.offsetY);

        // Calcular y fijar altura del placeholder (ajustando 10px si hace falta)
        this.placeholderHeight = rect.height - 10;
        // Modificamos la altura del placeholder
        this.placeholder.style.height = `${this.placeholderHeight}px`;

        // Insertar el placeholder justo antes del siguiente item del arrastrado
        // En otras palabras se inserta justo donde estaba el arrastrado
        this.list.insertBefore(this.placeholder, item.nextSibling);

        // Cambiar el ítem a posición absoluta para que siga el puntero libremente
        item.style.position = 'absolute';

        // clase CSS para estilos de arrastre
        item.classList.add('dragging');

        // Posicionar el ítem en la ubicación inicial del puntero
        this.moveAt(e.pageX, e.pageY);
    }

    // Se ejecuta mientras movemos el mouse
    onMouseMove(e) {
        // Si no hay un ítem arrastrando salimos
        if (!this.draggedItem) return;

        // Mover el ítem arrastrado
        this.moveAt(e.pageX, e.pageY);

        // Actualizar la lista de ítems que no están siendo arrastrados
        const items = [...this.list.querySelectorAll(this.items_selector)]
            .filter(el => el !== this.draggedItem && el !== this.placeholder);

        // placed para poder insertar el placeholder en la posición correcta
        let placed = false;

        // Determinar la posición del placeholder entre los elementos que no están siendo arrastrados
        for (const item of items) {
            // Se obtiene el rectángulo del elemento
            const rect = item.getBoundingClientRect();
            // Se calcula la posición vertical media del elemento
            const middleY = rect.top + rect.height / 2;
            // Si el mouse está por encima de la posición media, insertamos el placeholder antes
            if (e.clientY < middleY) {
                // Insertar el placeholder antes del ítem actual (del mouse por encima de su altura media)
                this.list.insertBefore(this.placeholder, item);
                placed = true;
                break;
            }
        }
        // Si no se colocó el placeholder, se añade al final de la lista
        if (!placed) {
            this.list.appendChild(this.placeholder);
        }

        // Verificar si el mouse está dentro del placeholder
        const phRect = this.placeholder.getBoundingClientRect();
        if (
            e.clientX >= phRect.left &&
            e.clientX <= phRect.right &&
            e.clientY >= phRect.top &&
            e.clientY <= phRect.bottom
        ) {
            // Dentro del área válida para soltar
            this.placeholder.classList.add('can-drop');
            this.draggedItem.style.cursor = 'grabbing';
        } else {
            // Fuera del área válida
            this.placeholder.classList.remove('can-drop');
            this.draggedItem.style.cursor = 'no-drop'; // cursor “bloqueado”
        }
    }

    // Y en onMouseUp limpiar cursor a normal:
    onMouseUp() {
        // Si no hay un ítem arrastrando salimos
        if (!this.draggedItem) return;
        // Mover el ítem arrastrado al lugar del placeholder
        this.list.insertBefore(this.draggedItem, this.placeholder);
        // Eliminar el placeholder
        this.placeholder.remove();
        // Restaurar estilos del ítem arrastrado
        this.draggedItem.style.position = '';
        this.draggedItem.style.width = '';
        this.draggedItem.style.top = '';
        this.draggedItem.style.left = '';
        this.draggedItem.style.pointerEvents = '';
        this.draggedItem.style.cursor = '';
        this.draggedItem.classList.remove('dragging');
        this.placeholder.classList.remove('can-drop');
        // Limpiar referencia al ítem arrastrado
        this.draggedItem = null;
    }


    // Método auxiliar para mover el ítem arrastrado a las coordenadas del puntero
    moveAt(pageX, pageY) {
        // Si no hay un ítem arrastrando salimos
        if (!this.draggedItem) return;
        // Mover el ítem arrastrado hacia las coordenadas del puntero
        this.draggedItem.style.top = `${pageY - this.offsetY}px`;
        this.draggedItem.style.left = `${pageX - this.offsetX}px`;
    }
}

// IIFE para la ejecución
(() => {
    new DragList('ul', 'li');
})();
