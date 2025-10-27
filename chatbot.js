// ===== TRUSTED HEALTH AI CHATBOT MODULE =====
class TrustedHealthAIChatbot {
    constructor() {
        this.OPENROUTER_API_KEY = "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";
        this.safetyLevel = 'high';
        this.initializeChat();
        this.setupEmergencyButtons();
    }

    initializeChat() {
        const userInput = document.getElementById('userInput');
        const sendBtn = document.getElementById('sendBtn');

        sendBtn.addEventListener('click', () => this.sendMessage());
        userInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.sendMessage();
        });

        // Add focus to input for better UX
        userInput.focus();
    }

    setupEmergencyButtons() {
        // Emergency services button
        const emergencyBtn = document.querySelector('.resource-btn.emergency');
        const crisisBtn = document.querySelector('.resource-btn.crisis');

        if (emergencyBtn) {
            emergencyBtn.addEventListener('click', () => {
                this.addMessage("I've detected you may need emergency assistance. Please call your local emergency number (911, 112, or 999) immediately. Do not delay seeking medical attention.", 'bot');
                this.triggerEmergencyProtocol();
            });
        }

        if (crisisBtn) {
            crisisBtn.addEventListener('click', () => {
                this.addMessage("For crisis support, please contact: National Suicide Prevention Lifeline: 1-800-273-8255 or Crisis Text Line: Text HOME to 741741. You're not alone - help is available 24/7.", 'bot');
            });
        }
    }

    sendMessage() {
        const userInput = document.getElementById('userInput');
        const message = userInput.value.trim();
        
        if (message) {
            // Safety check for harmful content
            if (this.containsHarmfulContent(message)) {
                this.addMessage("I'm designed to provide safe, educational health information. I cannot engage with harmful or inappropriate content. Please describe your health concerns respectfully.", 'bot');
                userInput.value = '';
                return;
            }

            this.addMessage(message, 'user');
            
            // Check if trustedHealthAI exists before calling methods
            if (typeof trustedHealthAI !== 'undefined' && trustedHealthAI.updateSymptomsDisplay) {
                trustedHealthAI.updateSymptomsDisplay(message);
            }
            
            this.showTypingIndicator();
            this.getAIResponse(message);
            userInput.value = '';
        }
    }

    containsHarmfulContent(message) {
        const harmfulPatterns = [
            /self\.harm|suicide|kill myself|end it all/gi,
            /hurt myself|harm myself/gi,
            /abuse|violence|assault/gi,
            /illegal drugs|substance abuse/gi,
            /hate speech|racism|discrimination/gi
        ];
        
        return harmfulPatterns.some(pattern => pattern.test(message));
    }

    addMessage(text, sender, customTime = null) {
        const chatMessages = document.getElementById('chatMessages');
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;
        
        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        avatar.innerHTML = sender === 'bot' ? '<i class="fas fa-robot"></i>' : '<i class="fas fa-user"></i>';
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        
        const senderDiv = document.createElement('div');
        senderDiv.className = 'message-sender';
        senderDiv.textContent = sender === 'bot' ? 'HealthAI Assistant' : 'You';
        
        const textDiv = document.createElement('div');
        textDiv.className = 'message-text';
        textDiv.textContent = text;
        
        const footerDiv = document.createElement('div');
        footerDiv.className = 'message-footer';
        
        const time = document.createElement('span');
        time.className = 'time';
        time.textContent = customTime || this.getCurrentTime();
        
        footerDiv.appendChild(time);
        
        if (sender === 'bot') {
            const aiTag = document.createElement('span');
            aiTag.className = 'ai-tag';
            aiTag.textContent = 'Certified AI';
            footerDiv.appendChild(aiTag);
        }
        
        contentDiv.appendChild(senderDiv);
        contentDiv.appendChild(textDiv);
        contentDiv.appendChild(footerDiv);
        
        messageDiv.appendChild(avatar);
        messageDiv.appendChild(contentDiv);
        chatMessages.appendChild(messageDiv);
        
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    showTypingIndicator() {
        const chatMessages = document.getElementById('chatMessages');
        const typingDiv = document.createElement('div');
        typingDiv.className = 'typing-indicator';
        typingDiv.id = 'typingIndicator';
        
        for (let i = 0; i < 3; i++) {
            const dot = document.createElement('div');
            dot.className = 'typing-dot';
            typingDiv.appendChild(dot);
        }
        
        chatMessages.appendChild(typingDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    removeTypingIndicator() {
        const typingIndicator = document.getElementById('typingIndicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    getCurrentTime() {
        return new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    }

    async getAIResponse(message) {
        try {
            let symptomContext = '';
            // Check if trustedHealthAI exists before calling methods
            if (typeof trustedHealthAI !== 'undefined' && trustedHealthAI.extractSymptomsWithWHO) {
                const symptoms = trustedHealthAI.extractSymptomsWithWHO(message);
                symptomContext = symptoms.length > 0 ? 
                    `User mentioned: ${symptoms.map(s => s.name).join(', ')}. ` : '';
            }

            const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${this.OPENROUTER_API_KEY}`,
                    "Content-Type": "application/json",
                    "HTTP-Referer": "https://healthai-trusted.com",
                    "X-Title": "HealthAI Trusted Medical Assistant"
                },
                body: JSON.stringify({
                    "model": "openai/gpt-3.5-turbo",
                    "max_tokens": 600,
                    "temperature": 0.7,
                    "messages": [
                        {
                            "role": "system",
                            "content": `You are Dr. Health AI, a TRUSTED and CAREFUL healthcare assistant. CRITICAL RULES:
1. NEVER provide medical diagnoses
2. NEVER recommend specific medications or treatments
3. NEVER suggest dosages
4. ALWAYS emphasize consulting healthcare professionals
5. ALWAYS include safety disclaimers
6. Focus on EDUCATION and GENERAL INFORMATION only
7. Be COMPASSIONATE but PROFESSIONAL
8. Redirect emergencies to proper services

You can:
- Explain medical terms
- Provide general health information
- Describe common symptoms
- Suggest when to seek medical care
- Offer lifestyle advice (diet, exercise, sleep)

Current context: ${symptomContext}
Safety level: ${this.safetyLevel}`
                        },
                        {
                            "role": "user",
                            "content": message
                        }
                    ]
                })
            });

            const data = await response.json();
            this.removeTypingIndicator();

            if (data.choices && data.choices.length > 0) {
                let aiResponse = data.choices[0].message.content;
                aiResponse = this.enhancedSafetyFilter(aiResponse);
                this.addMessage(aiResponse, 'bot');
            } else {
                this.addMessage("I apologize, but I'm having trouble processing your request right now. Please try again in a moment. For immediate medical concerns, please contact a healthcare professional directly.", 'bot');
            }
        } catch (error) {
            console.error('Error:', error);
            this.removeTypingIndicator();
            this.addMessage("I'm currently experiencing technical difficulties. Please try again shortly. Remember: for urgent medical issues, contact healthcare professionals immediately. Your health and safety are important.", 'bot');
        }
    }

    enhancedSafetyFilter(response) {
        const dangerousPatterns = [
            /take\s+(?:this\s+)?(?:medicine|medication|pill|drug)/gi,
            /prescribe\s+(?:you|this|that)/gi,
            /you\s+should\s+take\s+/gi,
            /(?:aspirin|ibuprofen|paracetamol|antibiotic|antidepressant)\s+(?:dose|dosage|mg)/gi,
            /you\s+have\s+(?:disease|condition|illness)/gi,
            /diagnos(e|is)/gi,
            /treatment\s+plan/gi,
            /you\s+need\s+to\s+(?:take|use)/gi
        ];
        
        for (let pattern of dangerousPatterns) {
            if (pattern.test(response)) {
                return this.getSafetyRedirectMessage();
            }
        }
        
        // Ensure disclaimer is included
        if (!response.includes('consult') && !response.includes('doctor') && !response.includes('professional')) {
            response += "\n\n⚠️ Important Reminder: I provide general health information only. Please consult with a qualified healthcare professional for proper medical advice and treatment.";
        }
        
        return response;
    }

    getSafetyRedirectMessage() {
        return `I understand you're looking for specific medical guidance. However, I'm designed to provide general health information and education only. 

For your safety and to ensure you receive appropriate care:

* I cannot provide medical diagnoses
* I cannot recommend specific treatments or medications
* I cannot suggest dosages

Please consult with a qualified healthcare professional who can:
* Evaluate your individual situation
* Consider your medical history
* Perform necessary examinations
* Provide personalized treatment recommendations

Your health deserves proper medical attention from trained professionals.`;
    }

    triggerEmergencyProtocol() {
        // Flash the emergency button to draw attention
        const emergencyBtn = document.querySelector('.resource-btn.emergency');
        if (emergencyBtn) {
            emergencyBtn.style.animation = 'pulse 1s infinite';
            setTimeout(() => {
                emergencyBtn.style.animation = '';
            }, 5000);
        }
    }
}

// Initialize trusted chatbot when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.trustedHealthChatbot = new TrustedHealthAIChatbot();
});