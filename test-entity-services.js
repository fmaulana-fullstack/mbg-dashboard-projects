const { api } = require('./src/services/apiClient');

async function testEntityServices() {
  console.log('🔍 Testing Entity Services...\n');
  
  try {
    // Test Dapur Service
    console.log('🏪 Testing Dapur Service...');
    const dapurs = await api.get('/dapurs');
    console.log(`✅ Dapurs found: ${Array.isArray(dapurs) ? dapurs.length : 0}`);
    if (Array.isArray(dapurs) && dapurs.length > 0) {
      console.log(`   Sample: ${dapurs[0].name || dapurs[0]._id}`);
    }
    
    // Test Koperasi Service
    console.log('\n🏦 Testing Koperasi Service...');
    const koperasis = await api.get('/koperasis');
    console.log(`✅ Koperasis found: ${Array.isArray(koperasis) ? koperasis.length : 0}`);
    if (Array.isArray(koperasis) && koperasis.length > 0) {
      console.log(`   Sample: ${koperasis[0].name || koperasis[0]._id}`);
    }
    
    // Test Sekolah Service
    console.log('\n🏫 Testing Sekolah Service...');
    const sekolahs = await api.get('/sekolahs');
    console.log(`✅ Sekolahs found: ${Array.isArray(sekolahs) ? sekolahs.length : 0}`);
    if (Array.isArray(sekolahs) && sekolahs.length > 0) {
      console.log(`   Sample: ${sekolahs[0].name || sekolahs[0]._id}`);
    }
    
    console.log('\n🎉 All entity services are working!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error('Error details:', error);
  }
}

// Run the test
testEntityServices(); 