document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const chatMessages = document.getElementById('chat-messages');
    const userInput = document.getElementById('user-input');
    const sendButton = document.getElementById('send-btn');
    const storyOptions = document.querySelectorAll('.story-option');
    const themeToggle = document.querySelector('.theme-toggle');
    const imageInput = document.getElementById('image-input');
    const loadingIndicator = document.getElementById('loading-indicator');
    const clearHistoryButton = document.getElementById('clear-history');
    const bgCanvas = document.getElementById('bg-canvas');
    const insightsToggle = document.getElementById('insights-toggle');

    // Initialize Three.js scene
    initStarryBackground();

    // Gemini API key and URL from environment variables

    // Initialize chat history from localStorage or create new
    let chatHistory = JSON.parse(localStorage.getItem('chatHistory')) || [];

    // Render existing chat history if available
    if (chatHistory.length > 0) {
        chatHistory.forEach(message => {
            if (message.role === 'user') {
                addUserMessage(message.content, message.timestamp);
            } else if (message.role === 'bot') {
                addBotMessage(message.content, message.timestamp);
            } else if (message.role === 'insights') {
                addInsights(message.content, message.timestamp);
            }
        });
        scrollToBottom();
    } else {
        // Add welcome message if no history - more neutral language
        const welcomeMessage = "Welcome to Myseen GPT! I'm your storytelling companion. I can create stories about various topics including mythology, fantasy, adventure, history, or any other theme you're interested in. What kind of story would you like to hear today?";
        addBotMessage(welcomeMessage);
        chatHistory.push({
            role: 'bot',
            content: welcomeMessage,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
        saveHistory();
    }

    // Load insights toggle preference from localStorage
    if (localStorage.getItem('insights-enabled') === 'false') {
        insightsToggle.checked = false;
    }

    // Save insights toggle preference to localStorage
    insightsToggle.addEventListener('change', () => {
        localStorage.setItem('insights-enabled', insightsToggle.checked);
    });

    // Theme toggle functionality
    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('light-theme');
        const icon = themeToggle.querySelector('i');
        
        if (document.body.classList.contains('light-theme')) {
            icon.classList.remove('fa-moon');
            icon.classList.add('fa-sun');
        } else {
            icon.classList.remove('fa-sun');
            icon.classList.add('fa-moon');
        }
        
        // Save theme preference
        localStorage.setItem('theme', document.body.classList.contains('light-theme') ? 'light' : 'dark');
    });

    // Check for saved theme preference
    if (localStorage.getItem('theme') === 'light') {
        document.body.classList.add('light-theme');
        themeToggle.querySelector('i').classList.remove('fa-moon');
        themeToggle.querySelector('i').classList.add('fa-sun');
    }

    // Story options click handlers with animation effect
    storyOptions.forEach(option => {
        option.addEventListener('click', () => {
            // Add pulse animation
            option.classList.add('pulse-animation');
            setTimeout(() => {
                option.classList.remove('pulse-animation');
            }, 300);
            
            const prompt = option.getAttribute('data-prompt');
            userInput.value = prompt;
            handleSendMessage();
        });
    });

    // Image input handler
    let selectedImage = null;
    imageInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file && file.type.startsWith('image/')) {
            selectedImage = file;
            // Show preview or indicator that an image is selected
            const label = imageInput.previousElementSibling;
            label.style.backgroundColor = 'var(--secondary-color)';
            label.innerHTML = '<i class="fas fa-check"></i>';
        }
    });

    // Send message handler
    function handleSendMessage() {
        const message = userInput.value.trim();
        if (!message) return;
        
        // Add user message to chat
        addUserMessage(message);
        
        // Save to history
        const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        chatHistory.push({
            role: 'user',
            content: message,
            timestamp: timestamp
        });
        saveHistory();
        
        // Clear input
        userInput.value = '';
        
        // Generate response
        generateResponse(message, selectedImage);
        
        // Reset image selection
        if (selectedImage) {
            selectedImage = null;
            const label = imageInput.previousElementSibling;
            label.style.backgroundColor = '';
            label.innerHTML = '<i class="fas fa-image"></i>';
            imageInput.value = '';
        }
    }

    // Send button click handler with animation
    sendButton.addEventListener('click', () => {
        sendButton.classList.add('send-pulse');
        setTimeout(() => {
            sendButton.classList.remove('send-pulse');
        }, 300);
        handleSendMessage();
    });

    // Enter key handler
    userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    });

    // Clear history button handler
    clearHistoryButton.addEventListener('click', () => {
        if (confirm('Are you sure you want to clear all chat history?')) {
            chatMessages.innerHTML = '';
            chatHistory = [];
            localStorage.removeItem('chatHistory');
            
            // Add welcome message - more neutral
            const welcomeMessage = "Chat history cleared. What kind of story would you like to hear now?";
            addBotMessage(welcomeMessage);
            chatHistory.push({
                role: 'bot',
                content: welcomeMessage,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            });
            saveHistory();
        }
    });

    // Function to generate response using Gemini API
    async function generateResponse(userPrompt, imageFile = null) {
        showLoading();
        
        try {
            // Get story settings
            const storyLength = document.getElementById('story-length').value;
            const storyStyle = document.getElementById('story-style').value;
            const storyTone = document.getElementById('story-tone').value;
            
            // Create enhanced prompt for storytelling - more neutral language
            const lengthGuide = {
                short: "Create a concise story in 1-2 short paragraphs (approximately 100-150 words)",
                medium: "Create a balanced story in 3-5 paragraphs (approximately 300-400 words)",
                long: "Create a detailed story in 5+ paragraphs (approximately 500-700 words)"
            };

            const styleGuide = {
                descriptive: "Use vivid imagery and detailed descriptions to paint a picture in the reader's mind",
                conversational: "Tell the story in a casual, friendly tone as if sharing with a friend",
                poetic: "Incorporate poetic elements, metaphors, and rhythmic language",
                humorous: "Include light-hearted elements and gentle humor while maintaining respect for the subject"
            };

            const toneGuide = {
                light: "Keep the mood uplifting and positive",
                neutral: "Maintain a balanced and objective tone",
                dark: "Explore deeper, more serious themes while staying appropriate",
                whimsical: "Add magical and fantastical elements to the narrative"
            };

            const systemPrompt = `You are a versatile storyteller capable of creating compelling narratives on any subject.

STRICT LENGTH REQUIREMENT: ${lengthGuide[storyLength]}
WRITING STYLE: ${styleGuide[storyStyle]}
TONE: ${toneGuide[storyTone]}

Additional guidelines:
- If creating stories about mythology or cultural topics, ensure cultural accuracy and respectful portrayal
- Include proper narrative structure with a clear beginning, middle, and end
- Focus on creating engaging and meaningful stories that resonate with readers
- Adapt the language complexity to match the chosen style
- Stay within the specified length limit strictly

Please generate a story about: ${userPrompt}`;

            // Prepare request body
            let requestBody = {
                contents: [
                    {
                        role: "user",
                        parts: [
                            { text: systemPrompt },
                            { text: userPrompt }
                        ]
                    }
                ],
                generationConfig: {
                    temperature: 0.7,
                    topK: 40,
                    topP: 0.95,
                    maxOutputTokens: 800,
                }
            };

            // Add image to request if provided
            if (imageFile) {
                const base64Image = await fileToBase64(imageFile);
                requestBody.contents[0].parts.push({
                    inlineData: {
                        mimeType: imageFile.type,
                        data: base64Image.split(',')[1]
                    }
                });
            }

            // Call Gemini API
            const response = await fetch(`${process.env.API_URL}?key=${process.env.API_KEY}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(requestBody)
            });

            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.error?.message || 'Failed to generate story');
            }

            // Extract the story from response
            const story = data.candidates?.[0]?.content?.parts?.[0]?.text || 
                          "I'm sorry, I couldn't generate a story at this time. Please try again with a different prompt.";
            
            // Add bot message to chat
            const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            addBotMessage(story, timestamp);
            
            // Save to history
            chatHistory.push({
                role: 'bot',
                content: story,
                timestamp: timestamp
            });
            saveHistory();

            // Generate insights if the toggle is checked
            if (insightsToggle.checked) {
                generateInsights(story);
            }
            
        } catch (error) {
            console.error('Error generating response:', error);
            const errorMessage = "I apologize, but I encountered an error while creating your story. Please try again with a different prompt.";
            addBotMessage(errorMessage);
            
            // Save error message to history
            chatHistory.push({
                role: 'bot',
                content: errorMessage,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            });
            saveHistory();
        } finally {
            hideLoading();
            scrollToBottom();
        }
    }

    // Function to generate insights from the story
    async function generateInsights(story) {
        try {
            const insightsPrompt = `Based on the following story, extract 3-5 key insights, lessons, or takeaways. Format them as bullet points, keeping each point concise (under 15 words if possible). Each point should begin with a bullet point or dash.

Story:
${story}`;

            const requestBody = {
                contents: [
                    {
                        role: "user",
                        parts: [
                            { text: insightsPrompt }
                        ]
                    }
                ],
                generationConfig: {
                    temperature: 0.2,
                    topK: 40,
                    topP: 0.95,
                    maxOutputTokens: 200,
                }
            };

            // Show a subtle loading indicator for insights
            const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            let loadingId = 'loading-insights-' + Date.now();
            
            const loadingHtml = `
                <div class="message bot-message" id="${loadingId}">
                    <div class="insights-box">
                        <div class="insights-header">
                            <i class="fas fa-lightbulb"></i> Generating insights...
                        </div>
                    </div>
                </div>
            `;
            chatMessages.insertAdjacentHTML('beforeend', loadingHtml);
            scrollToBottom();

            // Call Gemini API for insights
            const response = await fetch(`${API_URL}?key=${API_KEY}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(requestBody)
            });

            const data = await response.json();
            
            // Remove loading indicator
            const loadingElement = document.getElementById(loadingId);
            if (loadingElement) {
                loadingElement.remove();
            }
            
            if (!response.ok) {
                throw new Error(data.error?.message || 'Failed to generate insights');
            }

            // Extract insights from response
            let insights = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
            
            // Clean up insights to ensure they're properly formatted
            insights = insights.split('\n')
                .filter(line => line.trim())
                .map(line => {
                    // Ensure each line starts with a bullet
                    if (!line.trim().startsWith('-') && !line.trim().startsWith('•')) {
                        return '• ' + line.trim();
                    }
                    return line.trim();
                })
                .join('\n');
            
            if (!insights) {
                insights = "• Could not extract insights from this story.";
            }
            
            // Add insights to chat
            addInsights(insights, timestamp);
            
            // Save to history
            chatHistory.push({
                role: 'insights',
                content: insights,
                timestamp: timestamp
            });
            saveHistory();
            
        } catch (error) {
            console.error('Error generating insights:', error);
            // Add a fallback insight when there's an error
            const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            addInsights("• Could not generate insights for this story.", timestamp);
            
            chatHistory.push({
                role: 'insights',
                content: "• Could not generate insights for this story.",
                timestamp: timestamp
            });
            saveHistory();
        }
    }

    // Function to convert file to base64
    function fileToBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result);
            reader.onerror = error => reject(error);
        });
    }

    // Function to show loading indicator
    function showLoading() {
        loadingIndicator.classList.add('visible');
    }

    // Function to hide loading indicator
    function hideLoading() {
        loadingIndicator.classList.remove('visible');
    }

    // Function to add user message to chat
    function addUserMessage(message, time = null) {
        const timestamp = time || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const html = `
            <div class="message user-message">
                <div class="message-content">${message}</div>
                <div class="message-time">${timestamp}</div>
            </div>
        `;
        chatMessages.insertAdjacentHTML('beforeend', html);
        scrollToBottom();
    }

    // Function to add bot message to chat
    function addBotMessage(message, time = null) {
        const timestamp = time || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const html = `
            <div class="message bot-message">
                <div class="message-content">${message}</div>
                <div class="message-time">${timestamp}</div>
            </div>
        `;
        chatMessages.insertAdjacentHTML('beforeend', html);
        scrollToBottom();
    }
    
    // Function to add insights to chat
    function addInsights(insights, time = null) {
        const timestamp = time || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        // Process insights to create clean list items
        const insightsList = insights.split('\n')
            .filter(line => line.trim())
            .map(line => {
                // Remove bullet points or dashes at start of line
                return line.trim().replace(/^[-•]\s*/, '').trim();
            })
            .map(insight => `<li>${insight}</li>`)
            .join('');
        
        const html = `
            <div class="message bot-message">
                <div class="insights-box">
                    <div class="insights-header">
                        <i class="fas fa-lightbulb"></i> Key Insights
                    </div>
                    <ul class="insights-list">
                        ${insightsList}
                    </ul>
                    <div class="message-time">${timestamp}</div>
                </div>
            </div>
        `;
        chatMessages.insertAdjacentHTML('beforeend', html);
        scrollToBottom();
    }

    // Function to save chat history to localStorage
    function saveHistory() {
        localStorage.setItem('chatHistory', JSON.stringify(chatHistory));
    }

    // Function to scroll chat to bottom
    function scrollToBottom() {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // Function to initialize Three.js starry background - improved version
    function initStarryBackground() {
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 2000);
        const renderer = new THREE.WebGLRenderer({ 
            canvas: bgCanvas,
            alpha: true,
            antialias: true
        });
        
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        
        // Create multiple star layers for depth
        createStarLayer(2000, 0.5, 0xffffff, 1500);
        createStarLayer(1000, 0.8, 0xffffff, 1000);
        createStarLayer(500, 1.2, 0xffffff, 500);
        
        // Add colorful nebula particles
        createNebulaLayer(300, 1.5, 0x8256e0, 800);
        createNebulaLayer(200, 1.8, 0x5e72eb, 900);
        createNebulaLayer(100, 2.0, 0xff9ce6, 700);
        
        camera.position.z = 5;
        
        // Mouse interaction
        let mouseX = 0;
        let mouseY = 0;
        let targetX = 0;
        let targetY = 0;
        
        document.addEventListener('mousemove', (event) => {
            mouseX = (event.clientX - window.innerWidth / 2) * 0.0002;
            mouseY = (event.clientY - window.innerHeight / 2) * 0.0002;
        });
        
        // Create star layer function
        function createStarLayer(count, size, color, distance) {
            const geometry = new THREE.BufferGeometry();
            const vertices = [];
            
            for (let i = 0; i < count; i++) {
                const x = (Math.random() - 0.5) * distance;
                const y = (Math.random() - 0.5) * distance;
                const z = -(Math.random() * distance);
                vertices.push(x, y, z);
            }
            
            geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
            
            const material = new THREE.PointsMaterial({
                size: size,
                color: color,
                transparent: true,
                opacity: Math.random() * 0.5 + 0.5,
                sizeAttenuation: true
            });
            
            const stars = new THREE.Points(geometry, material);
            scene.add(stars);
            
            // Store reference for animation
            stars.userData = {
                rotationSpeed: {
                    x: Math.random() * 0.0002,
                    y: Math.random() * 0.0001
                }
            };
            
            return stars;
        }
        
        // Create nebula function
        function createNebulaLayer(count, size, color, distance) {
            const geometry = new THREE.BufferGeometry();
            const vertices = [];
            
            for (let i = 0; i < count; i++) {
                const x = (Math.random() - 0.5) * distance;
                const y = (Math.random() - 0.5) * distance;
                const z = -(Math.random() * distance);
                vertices.push(x, y, z);
            }
            
            geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
            
            const material = new THREE.PointsMaterial({
                size: size,
                color: color,
                transparent: true,
                opacity: 0.6,
                sizeAttenuation: true,
                blending: THREE.AdditiveBlending
            });
            
            const nebula = new THREE.Points(geometry, material);
            scene.add(nebula);
            
            // Store reference for animation
            nebula.userData = {
                rotationSpeed: {
                    x: Math.random() * 0.0003,
                    y: Math.random() * 0.0002
                }
            };
            
            return nebula;
        }
        
        // Animation function
        function animate() {
            requestAnimationFrame(animate);
            
            // Smooth mouse following
            targetX += (mouseX - targetX) * 0.05;
            targetY += (mouseY - targetY) * 0.05;
            
            // Rotate scene based on mouse position
            scene.rotation.x += 0.0005 + targetY * 0.3;
            scene.rotation.y += 0.0005 + targetX * 0.3;
            
            // Animate each object with its own rotation speed
            scene.children.forEach(child => {
                if (child.userData && child.userData.rotationSpeed) {
                    child.rotation.x += child.userData.rotationSpeed.x;
                    child.rotation.y += child.userData.rotationSpeed.y;
                }
            });
            
            renderer.render(scene, camera);
        }
        
        // Handle window resize
        window.addEventListener('resize', () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        });
        
        // Start animation
        animate();
    }
    
    // Add CSS for button animations
    const style = document.createElement('style');
    style.textContent = `
        @keyframes pulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.05); }
            100% { transform: scale(1); }
        }
        
        .pulse-animation {
            animation: pulse 0.3s ease-in-out;
        }
        
        @keyframes send-pulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.15) rotate(15deg); }
            100% { transform: scale(1); }
        }
        
        .send-pulse {
            animation: send-pulse 0.3s ease-in-out;
        }
    `;
    document.head.appendChild(style);
});
