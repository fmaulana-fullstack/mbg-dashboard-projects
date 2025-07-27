// Test frontend API integration
const API_BASE_URL = 'http://localhost:5000/api';

async function testFrontendAPI() {
  console.log('🔍 Testing Frontend API Integration...\n');
  
  // Test 1: Test login with valid credentials
  try {
    console.log('1. Testing Login with Valid Credentials...');
    const loginResponse = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        email: 'superadmin@mbg.com', 
        password: 'password123' 
      })
    });
    
    console.log(`   Status: ${loginResponse.status}`);
    
    if (loginResponse.ok) {
      const loginData = await loginResponse.json();
      console.log(`   ✅ Login successful: ${loginData.user?.name}`);
      
      // Test 2: Test /auth/me with token
      console.log('\n2. Testing /auth/me with token...');
      const meResponse = await fetch(`${API_BASE_URL}/auth/me`, {
        headers: { 
          'Authorization': `Bearer ${loginData.token}`,
          'Content-Type': 'application/json'
        }
      });
      
      console.log(`   Status: ${meResponse.status}`);
      if (meResponse.ok) {
        const meData = await meResponse.json();
        console.log(`   ✅ Auth/me successful: ${meData.name}`);
        
        // Test 3: Test products with token
        console.log('\n3. Testing Products with token...');
        const productsResponse = await fetch(`${API_BASE_URL}/products`, {
          headers: { 
            'Authorization': `Bearer ${loginData.token}`,
            'Content-Type': 'application/json'
          }
        });
        
        console.log(`   Status: ${productsResponse.status}`);
        if (productsResponse.ok) {
          const productsData = await productsResponse.json();
          console.log(`   ✅ Products successful: Found ${productsData.data?.length || 0} products`);
        } else {
          const errorData = await productsResponse.text();
          console.log(`   ❌ Products failed: ${errorData}`);
        }
        
        // Test 4: Test users with token
        console.log('\n4. Testing Users with token...');
        const usersResponse = await fetch(`${API_BASE_URL}/users`, {
          headers: { 
            'Authorization': `Bearer ${loginData.token}`,
            'Content-Type': 'application/json'
          }
        });
        
        console.log(`   Status: ${usersResponse.status}`);
        if (usersResponse.ok) {
          const usersData = await usersResponse.json();
          console.log(`   ✅ Users successful: Found ${usersData.data?.length || 0} users`);
        } else {
          const errorData = await usersResponse.text();
          console.log(`   ❌ Users failed: ${errorData}`);
        }
        
      } else {
        const errorData = await meResponse.text();
        console.log(`   ❌ Auth/me failed: ${errorData}`);
      }
      
    } else {
      const errorData = await loginResponse.text();
      console.log(`   ❌ Login failed: ${errorData}`);
    }
    
  } catch (error) {
    console.log(`   ❌ Error: ${error.message}`);
  }
  
  console.log('\n✅ Frontend API Integration Test Complete!');
}

// Run the test
testFrontendAPI().catch(console.error); 