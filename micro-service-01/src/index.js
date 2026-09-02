// index.js
const express = require('express');
const app = express();
const PORT = process.env.PORT || 5000
const MicroService02GraftClient = require('./ms02.graft-client')
const other = new MicroService02GraftClient()

app.get('/', async (req, res) =>  {
   await other.receiveMessage('Greetings from the Micro Service #01')
   res.send('we already send a message to the micro service number 02')
})

app.listen(PORT, () => console.log(`I just connected on port ${PORT}!`))
