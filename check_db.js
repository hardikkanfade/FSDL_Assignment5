const mongoose = require('mongoose');

async function checkCollections() {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/test1');
        const collections = await mongoose.connection.db.listCollections().toArray();
        console.log('Collections in test1 db:');
        collections.forEach(c => console.log(' - ' + c.name));

        if (collections.some(c => c.name === 'students')) {
            const count = await mongoose.connection.db.collection('students').countDocuments();
            console.log(`Total students found: ${count}`);
        }
    } catch (err) {
        console.error(err);
    } finally {
        await mongoose.disconnect();
    }
}

checkCollections();
