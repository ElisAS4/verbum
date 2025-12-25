let recognition;
let isListening = false;

if ('webkitSpeechRecognition' in window) {
    recognition = new webkitSpeechRecognition();
    recognition.lang = 'pt-BR';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
        isListening = true;
        document.getElementById('mic-btn').classList.add('listening');
        document.getElementById('status').innerText = "O Pai está ouvindo...";
    };

    recognition.onresult = (event) => {
        const text = event.results[0][0].transcript;
        document.getElementById('question-display').innerText = `"${text}"`;
        sendToDivineAI(text);
    };

    recognition.onerror = (event) => {
        console.error(event.error);
        stopListening();
    };

    recognition.onend = () => {
        stopListening();
    };
}

function toggleListening() {
    if (isListening) {
        recognition.stop();
    } else {
        document.getElementById('response-container').classList.add('hidden');
        document.getElementById('question-display').innerText = "";
        window.speechSynthesis.cancel(); // Para qualquer fala anterior
        recognition.start();
    }
}

function stopListening() {
    isListening = false;
    document.getElementById('mic-btn').classList.remove('listening');
    document.getElementById('status').innerText = "Toque no microfone para falar...";
}

function sendToDivineAI(text) {
    document.getElementById('status').innerText = "Ouvindo seu coração...";
    
    fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: text })
    })
    .then(response => response.json())
    .then(data => {
        displayAndSpeak(data.answer);
    })
    .catch(error => {
        console.error('Erro:', error);
        document.getElementById('status').innerText = "Houve um silêncio. Tente falar novamente.";
    });
}

function displayAndSpeak(text) {
    const responseArea = document.getElementById('response-container');
    const responseText = document.getElementById('response');
    
    responseArea.classList.remove('hidden');
    responseText.innerText = text;
    document.getElementById('status').innerText = "Ouça a sabedoria divina...";

    // Síntese de Voz (TTS)
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'pt-BR';
    utterance.rate = 0.9; 
    utterance.pitch = 0.8; 

    window.speechSynthesis.speak(utterance);
    
    utterance.onend = () => {
        document.getElementById('status').innerText = "Toque no microfone para continuar a conversa.";
    };
}
