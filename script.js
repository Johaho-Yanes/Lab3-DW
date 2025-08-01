document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('contactForm');
    const submitBtn = document.getElementById('submit-btn');
    const btnText = document.getElementById('btn-text');
    const loading = document.getElementById('loading');
    const responseMessage = document.getElementById('response-message');

    // Endpoint de tu API Gateway (reemplaza con tu URL real)
    const API_ENDPOINT = 'https://b8s1z9h7o6.execute-api.us-east-2.amazonaws.com/formularioContacto';

    // Validación en tiempo real
    const inputs = form.querySelectorAll('input, textarea');
    inputs.forEach(input => {
        input.addEventListener('blur', validateField);
        input.addEventListener('input', clearError);
    });

    function validateField(e) {
        const field = e.target;
        const errorElement = document.getElementById(`${field.name}-error`);
        
        if (!field.validity.valid) {
            showError(field, errorElement);
        } else {
            clearFieldError(errorElement);
        }
    }

    function showError(field, errorElement) {
        let message = '';
        
        if (field.validity.valueMissing) {
            message = 'Este campo es obligatorio';
        } else if (field.validity.tooShort) {
            message = `Mínimo ${field.minLength} caracteres`;
        } else if (field.validity.tooLong) {
            message = `Máximo ${field.maxLength} caracteres`;
        } else if (field.validity.patternMismatch) {
            message = 'Solo se permiten letras y espacios';
        } else if (field.validity.typeMismatch) {
            message = 'Formato de email inválido';
        }
        
        errorElement.textContent = message;
        field.classList.add('error');
    }

    function clearFieldError(errorElement) {
        errorElement.textContent = '';
    }

    function clearError(e) {
        const field = e.target;
        const errorElement = document.getElementById(`${field.name}-error`);
        
        if (field.validity.valid) {
            clearFieldError(errorElement);
            field.classList.remove('error');
        }
    }

    function showResponseMessage(message, type) {
        responseMessage.textContent = message;
        responseMessage.className = `response-message ${type}`;
        responseMessage.style.display = 'block';
        
        setTimeout(() => {
            responseMessage.style.display = 'none';
        }, 5000);
    }

    function sanitizeInput(input) {
        return input.trim().replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
    }

    async function submitForm(formData) {
        try {
            const response = await fetch(API_ENDPOINT, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            const result = await response.json();

            if (response.ok) {
                showResponseMessage('¡Mensaje enviado con éxito! Te contactaremos pronto.', 'success');
                form.reset();
            } else {
                throw new Error(result.error || 'Error del servidor');
            }
        } catch (error) {
            console.error('Error:', error);
            showResponseMessage('Error al enviar el mensaje. Por favor, intenta nuevamente.', 'error');
        }
    }

    form.addEventListener('submit', async function(e) {
        e.preventDefault();

        // Validar formulario completo
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        // Mostrar estado de carga
        submitBtn.disabled = true;
        btnText.style.display = 'none';
        loading.style.display = 'inline';

        // Sanitizar y preparar datos
        const formData = {
            nombre: sanitizeInput(form.nombre.value),
            email: sanitizeInput(form.email.value),
            mensaje: sanitizeInput(form.mensaje.value),
            timestamp: new Date().toISOString()
        };

        await submitForm(formData);

        // Restaurar estado del botón
        submitBtn.disabled = false;
        btnText.style.display = 'inline';
        loading.style.display = 'none';
    });
});