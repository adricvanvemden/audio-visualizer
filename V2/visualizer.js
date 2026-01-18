window.addEventListener('load', function() {
    const canvas = document.getElementById('visualizer');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // Get UI elements
    const color1Input = document.getElementById('color1');
    const color2Input = document.getElementById('color2');
    const color3Input = document.getElementById('color3');
    const sensitivityInput = document.getElementById('sensitivity');
    const barsInput = document.getElementById('bars');
    const barWidthInput = document.getElementById('barwidth');
    const fftSizeInput = document.getElementById('fftSize');
    const visualTypeInput = document.getElementById('visualType');  // Toggle for circle visualizer

    // Initialize Microphone
    let fftSize = parseInt(fftSizeInput.value);
    const microphone = new Microphone(fftSize);

    // Handle FFT size change
    fftSizeInput.addEventListener('change', () => {
        fftSize = parseInt(fftSizeInput.value);
        microphone.setFftSize(fftSize);
    });

        // Responsive canvas setup
        function resizeCanvas() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }
        
        // Call this function whenever the window is resized
        window.addEventListener('resize', resizeCanvas);
    
        // Call it on load to set the initial size
        resizeCanvas();

    // Color interpolation utility
    function interpolateColor(color1, color2, color3, numBars, i) {
        let factor;
        if (i < numBars / 3) {
            factor = i / (numBars / 3);
            return interpolateTwoColors(color1, color2, factor);
        } else if (i < (2 * numBars) / 3) {
            factor = (i - numBars / 3) / (numBars / 3);
            return interpolateTwoColors(color2, color3, factor);
        } else {
            return color3;
        }
    }

    function interpolateTwoColors(color1, color2, factor) {
        const result = color1.slice(1).match(/.{2}/g).map((hex, i) => {
            const c1 = parseInt(hex, 16);
            const c2 = parseInt(color2.slice(1).match(/.{2}/g)[i], 16);
            return Math.round(c1 + (c2 - c1) * factor).toString(16).padStart(2, '0');
        });
        return `#${result.join('')}`;
    }

    // Radial visualizer (bars in a circle)
    function drawRadialBars(frequencyData) {
        const numBars = parseInt(barsInput.value);
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const radius = canvas.height / 6; // Radius of the circle
        const sensitivity = parseFloat(sensitivityInput.value);

        const color1 = color1Input.value;
        const color2 = color2Input.value;
        const color3 = color3Input.value;

        for (let i = 0; i < numBars; i++) {
            const angle = (i / numBars) * Math.PI * 2;  // Calculate angle for each bar
            const index = Math.floor(i * frequencyData.length / numBars);
            const barHeight = frequencyData[index] * sensitivity;
            const xStart = centerX + Math.cos(angle) * radius;
            const yStart = centerY + Math.sin(angle) * radius;
            const xEnd = centerX + Math.cos(angle) * (radius + barHeight);
            const yEnd = centerY + Math.sin(angle) * (radius + barHeight);

            const color = interpolateColor(color1, color2, color3, numBars, i);
            ctx.strokeStyle = color;
            ctx.lineWidth = 2;

            // Draw radial bar
            ctx.beginPath();
            ctx.moveTo(xStart, yStart);
            ctx.lineTo(xEnd, yEnd);
            ctx.stroke();
        }
    }

    // Bar visualizer (default)
    function drawBars(frequencyData) {
        const numBars = parseInt(barsInput.value);
        const _barWidth = parseFloat(barWidthInput.value); // Get the bar width input value
        const barWidth = (canvas.width / numBars) * _barWidth; // Use the input value to calculate bar width
        let barHeight;
        let x = 0;
    
        const color1 = color1Input.value;
        const color2 = color2Input.value;
        const color3 = color3Input.value;
        const sensitivity = parseFloat(sensitivityInput.value);
    
        for (let i = 0; i < numBars; i++) {
            const index = Math.floor(i * frequencyData.length / numBars);
            barHeight = frequencyData[index] * sensitivity;
            const color = interpolateColor(color1, color2, color3, numBars, i);
            ctx.fillStyle = color;
            ctx.fillRect(x, canvas.height - barHeight / 2, barWidth, barHeight / 2);
            x += barWidth + 1;
        }
    }

    // Drawing logic
    function drawVisualizer() {
        if (microphone.initialized) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            const frequencyData = microphone.getFrequencyData();
            
            // Toggle between visualizers
            if (visualTypeInput.checked) {
                drawRadialBars(frequencyData);  // Draw radial bars in a circle
            } else {
                drawBars(frequencyData);  // Default straight bar visualizer
            }
        }
        requestAnimationFrame(drawVisualizer);
    }

    // Start drawing
    drawVisualizer();

    // Handle window resizing
    window.addEventListener('resize', function() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });
});
