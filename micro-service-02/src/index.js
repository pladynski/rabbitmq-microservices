// index.js
const express = require('express');
const app = express();
const PORT = process.env.PORT || 4000
const MicroService01GraftClient = require('./ms01.graft-client')
const other = new MicroService01GraftClient()

app.get('/', async (req, res) =>  {
   await other.receiveMessage('Greetings from the Micro Service #02')
   res.send('we already send a message to the micro service number 01')
})

app.listen(PORT, () => console.log(`I just connected on port ${PORT}!`))
