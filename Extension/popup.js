document.getElementById('scanBtn').addEventListener('click', async () => {
    const resultDiv = document.getElementById('result');
    const btn = document.getElementById('scanBtn');

    btn.disabled = true;
    btn.textContent = "Analyzing...";
    resultDiv.textContent = "";

    try {
        let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        
        const injectionResults = await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: () => {
                return document.body.innerText.replace(/\s+/g, ' ').trim().substring(0, 30000); 
            }
        });

        const pageText = injectionResults[0].result;
        if (!pageText || pageText.length < 50) throw new Error("Page text empty.");

        const response = await fetch('http://127.0.0.1:8000/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url: tab.url, text: pageText })
        });

        const data = await response.json();
        
        if (data.response) {
            let rawText = data.response;
            let htmlContent = "";

            // --- 1. EXTRACT SCORE ---
            let score = 0;
            const scoreMatch = rawText.match(/RISK SCORE:?\s*(\d+(\.\d+)?)\/10/i);
            
            if (scoreMatch) {
                score = parseFloat(scoreMatch[1]);
                let scoreColor = '#e74c3c'; // Red
                if (score <= 4) scoreColor = '#27ae60'; // Green
                else if (score <= 7) scoreColor = '#f39c12'; // Orange
                
                // BADGE: Reduced margin-bottom to 10px (was 15px)
                htmlContent += `
                    <div style="
                        background-color: ${scoreColor}; color: white; padding: 12px; 
                        border-radius: 8px; text-align: center; margin-bottom: 10px;
                        box-shadow: 0 2px 5px rgba(0,0,0,0.2);
                    ">
                        <div style="font-size: 11px; text-transform: uppercase; opacity: 0.9; margin-bottom: 2px;">Risk Score</div>
                        <div style="font-size: 32px; font-weight: 900; line-height: 1;">${score}/10</div>
                    </div>
                `;
                
                rawText = rawText.replace(/.*RISK SCORE:?\s*\d+(\.\d+)?\/10.*/i, '');
            }

            // --- 2. TIGHTER CLEANING 🧹 ---
            
            // Remove artifacts
            rawText = rawText.replace(/^\d+\.\s*/gm, '');

            // Headers: Tighter margins (margin-top: 12px, margin-bottom: 4px)
            // Also eats the newline immediately after the header
            rawText = rawText.replace(
                /[\r\n]*EXECUTIVE SUMMARY:?[\r\n]*/gi, 
                '<div style="font-weight: 800; font-size: 13px; color: #2c3e50; margin-top: 0px; margin-bottom: 4px;">EXECUTIVE SUMMARY</div>'
            );
            
            rawText = rawText.replace(
                /[\r\n]*KEY CONCERNS:?[\r\n]*/gi, 
                '<div style="font-weight: 800; font-size: 13px; color: #2c3e50; margin-top: 12px; margin-bottom: 4px;">KEY CONCERNS</div>'
            );

            // Formatting
            rawText = rawText.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
            rawText = rawText.replace(/\* /g, '• ');

            // 3. COMPACT NEWLINES
            // First, collapse multiple newlines into one
            rawText = rawText.replace(/[\r\n]+/g, '<br>');
            
            // CRITICAL FIX: Remove any <br> that sits immediately after a Header DIV
            // This deletes the "double gap"
            rawText = rawText.replace(/(<\/div>)\s*<br>/g, '$1');

            htmlContent += `<div style="font-size: 12px; line-height: 1.4; color: #444;">${rawText}</div>`;
            resultDiv.innerHTML = htmlContent; 
        }

    } catch (error) {
        resultDiv.textContent = "Error: " + error.message;
    } finally {
        btn.disabled = false;
        btn.textContent = "Scan Terms of Service";
    }
});