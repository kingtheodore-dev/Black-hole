
/**
 * MediaController & SHA-256 Authentication System
 */

async function sha256(message) {
    if (typeof window !== 'undefined' && (!window.isSecureContext || !window.crypto || !window.crypto.subtle)) {
        throw new Error('Secure context required: crypto.subtle is only available over HTTPS or localhost.');
    }
    const msgBuffer = new TextEncoder().encode(message);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

class AuthService {
    constructor(storedHash) {
        this.storedHash = storedHash;
    }

    async authenticate(password) {
        const hash = await sha256(password);
        return hash === this.storedHash;
    }
}

class MediaController {
    constructor(authService) {
        this.authService = authService;
        this.isAuthenticated = false;
        this.isPlaying = false;
        this.currentTrack = null;
    }

    async login(password) {
        this.isAuthenticated = await this.authService.authenticate(password);
        return this.isAuthenticated;
    }

    play(track) {
        if (!this.isAuthenticated) {
            throw new Error("Authentication required to control media.");
        }
        this.currentTrack = track;
        this.isPlaying = true;
    }

    pause() {
        if (!this.isAuthenticated) {
            throw new Error("Authentication required to control media.");
        }
        this.isPlaying = false;
    }
}

window.AuthService = AuthService;
window.MediaController = MediaController;
