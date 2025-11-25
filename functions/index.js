const functions = require("firebase-functions");
const admin = require("firebase-admin");

admin.initializeApp();

exports.saveData = functions.https.onRequest(async (req, res) => {
  // Enable CORS
  res.set('Access-Control-Allow-Origin', '*');
  
  if (req.method === 'OPTIONS') {
    // Send response to OPTIONS requests
    res.set('Access-Control-Allow-Methods', 'GET, POST');
    res.set('Access-Control-Allow-Headers', 'Content-Type');
    res.set('Access-Control-Max-Age', '3600');
    res.status(204).send('');
    return;
  }

  const text = req.body.text || "No text provided";
  
  // Format date as requested: “2025-25-11_18:30:02”
  // Note: JS Date formatting is a bit manual to match exact string
  const now = new Date();
  const pad = (n) => n.toString().padStart(2, '0');
  const dateStr = `${now.getFullYear()}-${pad(now.getDate())}-${pad(now.getMonth() + 1)}_${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

  const dataToSave = {
    [dateStr]: text
  };

  try {
    // Save to Firestore collection 'demo_inputs'
    await admin.firestore().collection('demo_inputs').add(dataToSave);
    
    res.json({ 
      message: "Data saved successfully", 
      savedData: dataToSave 
    });
  } catch (error) {
    console.error("Error saving data", error);
    res.status(500).send({ error: error.message });
  }
});
