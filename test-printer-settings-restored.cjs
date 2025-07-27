const fetch = require('node-fetch');

// Simulate the apiClient
const API_BASE_URL = 'http://localhost:5000/api';

async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    ...options
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`HTTP ${response.status}: ${errorText}`);
  }

  // Handle 204 No Content
  if (response.status === 204) {
    return null;
  }

  return response.json();
}

async function testPrinterSettingsRestored() {
  console.log('🔍 Testing Printer Settings (Restored)...\n');
  
  try {
    // Test Get Printer Settings
    console.log('📋 Testing getPrinterSettings...');
    const settings = await apiRequest('/printer-settings');
    console.log(`✅ Printer settings found: ${Array.isArray(settings) ? settings.length : 0}`);
    
    if (Array.isArray(settings) && settings.length > 0) {
      console.log(`   Sample setting: ${settings[0].documentType || settings[0]._id}`);
      console.log(`   Is default: ${settings[0].isDefault || false}`);
      console.log(`   Entity: ${settings[0].entityName || settings[0].entityType}`);
      
      // Show all document types
      const documentTypes = [...new Set(settings.map(s => s.documentType))];
      console.log(`   Document types: ${documentTypes.join(', ')}`);
      
      // Show entity types
      const entityTypes = [...new Set(settings.map(s => s.entityType))];
      console.log(`   Entity types: ${entityTypes.join(', ')}`);
    } else {
      console.log('   No settings found - this is normal for new users');
    }
    
    // Test Get Printer Settings by Document Type
    console.log('\n📄 Testing getPrinterSettings by document type...');
    const invoiceSettings = await apiRequest('/printer-settings?documentType=invoice');
    console.log(`✅ Invoice settings found: ${Array.isArray(invoiceSettings) ? invoiceSettings.length : 0}`);
    
    // Test Get Printer Settings by Entity Type
    console.log('\n🏢 Testing getPrinterSettings by entity type...');
    const dapurSettings = await apiRequest('/printer-settings?entityType=dapur');
    console.log(`✅ Dapur settings found: ${Array.isArray(dapurSettings) ? dapurSettings.length : 0}`);
    
    const koperasiSettings = await apiRequest('/printer-settings?entityType=koperasi');
    console.log(`✅ Koperasi settings found: ${Array.isArray(koperasiSettings) ? koperasiSettings.length : 0}`);
    
    const sekolahSettings = await apiRequest('/printer-settings?entityType=sekolah');
    console.log(`✅ Sekolah settings found: ${Array.isArray(sekolahSettings) ? sekolahSettings.length : 0}`);
    
    // Test Get All Settings with Pagination
    console.log('\n📊 Testing getPrinterSettings with pagination...');
    const allSettings = await apiRequest('/printer-settings?limit=100&page=1');
    console.log(`✅ All settings (with pagination): ${Array.isArray(allSettings) ? allSettings.length : 0}`);
    
    // Test Get All Settings without Pagination
    console.log('\n📊 Testing getPrinterSettings without pagination...');
    const allSettingsNoPagination = await apiRequest('/printer-settings?limit=0');
    console.log(`✅ All settings (no pagination): ${Array.isArray(allSettingsNoPagination) ? allSettingsNoPagination.length : 0}`);
    
    console.log('\n🎉 Printer settings test completed successfully!');
    console.log('✅ Check the numbers above to see if all 42 settings are visible');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error('Error details:', error);
  }
}

// Run the test
testPrinterSettingsRestored(); 