class Microphone {
    constructor(fftSize) {
        this.initialized = false;
        navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
            this.audioCtx = new AudioContext();
            this.microphone = this.audioCtx.createMediaStreamSource(stream);
            this.analyser = this.audioCtx.createAnalyser();
            this.setFftSize(fftSize);
            this.microphone.connect(this.analyser);
            this.initialized = true;
        }).catch((err) => {
            alert('Error accessing microphone: ' + err);
        });
    }

    setFftSize(fftSize) {
        this.analyser.fftSize = fftSize;
        this.bufferLength = this.analyser.frequencyBinCount;
        this.dataArray = new Uint8Array(this.bufferLength);
    }

    getFrequencyData() {
        this.analyser.getByteFrequencyData(this.dataArray);
        return this.dataArray;
    }
}
