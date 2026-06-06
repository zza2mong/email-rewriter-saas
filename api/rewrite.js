module.exports = async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method Not Allowed' });
    }

    const { emailText, targetLang, targetTone, userApiKey } = req.body;

    const apiKey = userApiKey || process.env.MY_SECRET_OPENAI_KEY;

    if (!apiKey) {
        return res.status(401).json({ error: 'API key required. Please enter your own API key or subscribe to Premium.' });
    }

    const prompt = `Translate and rewrite the following email into ${targetLang}. The tone should be ${targetTone}. Ensure the grammar is perfect and natural. Do not include any extra introductory text, just provide the final email output.\n\nOriginal Email:\n${emailText}`;

    try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: 'gpt-4o-mini', 
                messages: [{ role: 'user', content: prompt }],
                temperature: 0.7,
            })
        });

        const data = await response.json();

        if (data.error) {
            return res.status(400).json({ error: data.error.message });
        }

        res.status(200).json({ result: data.choices[0].message.content });
    } catch (error) {
        res.status(500).json({ error: 'A server error occurred. Please try again later.' });
    }
}