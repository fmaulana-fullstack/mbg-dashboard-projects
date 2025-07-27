const API_BASE_URL = 'http://localhost:5000/api';

async function testApiConnection() {
  console.log('🔍 Testing API Connection...\n');
  
  // Test 1: Health Check
  try {
    console.log('1. Testing Health Check...');
    const healthResponse = await fetch(`${API_BASE_URL}/health`);
    console.log(`   Status: ${healthResponse.status}`);
    if (healthResponse.ok) {
      const healthData = await healthResponse.json();
      console.log(`   Response: ${JSON.stringify(healthData)}`);
    }
  } catch (error) {
    console.log(`   ❌ Error: ${error.message}`);
  }
  
  // Test 2: Auth Login (without credentials)
  try {
    console.log('\n2. Testing Auth Login Endpoint...');
    const loginResponse = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'test@test.com', password: 'test' })
    });
    console.log(`   Status: ${loginResponse.status}`);
    if (loginResponse.ok) {
      const loginData = await loginResponse.json();
      console.log(`   Response: ${JSON.stringify(loginData)}`);
    } else {
      const errorData = await loginResponse.text();
      console.log(`   Error Response: ${errorData}`);
    }
  } catch (error) {
    console.log(`   ❌ Error: ${error.message}`);
  }
  
  // Test 3: Products Endpoint
  try {
    console.log('\n3. Testing Products Endpoint...');
    const productsResponse = await fetch(`${API_BASE_URL}/products`);
    console.log(`   Status: ${productsResponse.status}`);
    if (productsResponse.ok) {
      const productsData = await productsResponse.json();
      console.log(`   Response Structure: ${JSON.stringify(productsData).substring(0, 200)}...`);
    } else {
      const errorData = await productsResponse.text();
      console.log(`   Error Response: ${errorData}`);
    }
  } catch (error) {
    console.log(`   ❌ Error: ${error.message}`);
  }
  
  // Test 4: Users Endpoint
  try {
    console.log('\n4. Testing Users Endpoint...');
    const usersResponse = await fetch(`${API_BASE_URL}/users`);
    console.log(`   Status: ${usersResponse.status}`);
    if (usersResponse.ok) {
      const usersData = await usersResponse.json();
      console.log(`   Response Structure: ${JSON.stringify(usersData).substring(0, 200)}...`);
    } else {
      const errorData = await usersResponse.text();
      console.log(`   Error Response: ${errorData}`);
    }
  } catch (error) {
    console.log(`   ❌ Error: ${error.message}`);
  }
  
  console.log('\n✅ API Connection Test Complete!');
}

// Run the test
testApiConnection().catch(console.error); 