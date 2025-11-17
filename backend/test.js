// test.js - Versión mínima para probar
const express = require('express');
const app = express();
const PORT = 5000;

app.get('/', (req, res) => {
    res.json({ message: '¡Funciona!', timestamp: new Date() });
});

app.listen(PORT, () => {
    console.log(`✅ Test server running on port ${PORT}`);
    console.log(`✅ Test: http://localhost:${PORT}/`);
});