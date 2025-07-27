const https = require('https');
const http = require('http');

// Simulate the apiClient
const API_BASE_URL = 'http://localhost:5000/api';

async function apiRequest(endpoint, options = {}) {
  return new Promise((resolve, reject) => {
    const url = `${API_BASE_URL}${endpoint}`;
    const urlObj = new URL(url);
    
    const requestOptions = {
      hostname: urlObj.hostname,
      port: urlObj.port,
      path: urlObj.pathname + urlObj.search,
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      }
    };

    const protocol = urlObj.protocol === 'https:' ? https : http;
    
    const req = protocol.request(requestOptions, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          try {
            const jsonData = JSON.parse(data);
            resolve(jsonData);
          } catch (error) {
            resolve(data);
          }
        } else {
          reject(new Error(`HTTP ${res.statusCode}: ${data}`));
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    if (options.body) {
      req.write(JSON.stringify(options.body));
    }
    
    req.end();
  });
}

async function testPrinterSettingsAll() {
  console.log('🔍 Testing Printer Settings (All Settings)...\n');
  
  try {
    // Test Get All Printer Settings
    console.log('📋 Testing getPrinterSettings (all)...');
    const settings = await apiRequest('/printer-settings');
    console.log(`✅ Total printer settings found: ${Array.isArray(settings) ? settings.length : 0}`);
    
    if (Array.isArray(settings) && settings.length > 0) {
      console.log(`   First setting: ${settings[0].documentType || settings[0]._id}`);
      console.log(`   Is default: ${settings[0].isDefault || false}`);
      console.log(`   Entity: ${settings[0].entityName || settings[0].entityType}`);
      
      // Show all document types
      const documentTypes = [...new Set(settings.map(s => s.documentType))];
      console.log(`   Document types: ${documentTypes.join(', ')}`);
      
      // Show entity types
      const entityTypes = [...new Set(settings.map(s => s.entityType))];
      console.log(`   Entity types: ${entityTypes.join(', ')}`);
      
      // Count by entity type
      const entityCounts = {};
      settings.forEach(s => {
        entityCounts[s.entityType] = (entityCounts[s.entityType] || 0) + 1;
      });
      console.log('   Count by entity type:');
      Object.entries(entityCounts).forEach(([entityType, count]) => {
        console.log(`     ${entityType}: ${count}`);
      });
      
      // Count by document type
      const documentCounts = {};
      settings.forEach(s => {
        documentCounts[s.documentType] = (documentCounts[s.documentType] || 0) + 1;
      });
      console.log('   Count by document type:');
      Object.entries(documentCounts).forEach(([docType, count]) => {
        console.log(`     ${docType}: ${count}`);
      });
      
      // Check if we have 42 settings
      if (settings.length === 42) {
        console.log('\n🎉 SUCCESS: Found all 42 printer settings!');
      } else if (settings.length > 42) {
        console.log(`\n⚠️ Found ${settings.length} settings (more than expected 42)`);
      } else {
        console.log(`\n❌ Found only ${settings.length} settings (expected 42)`);
      }
    } else {
      console.log('   No settings found - this is unexpected');
    }
    
    // Test Get Printer Settings by Entity Type
    console.log('\n🏢 Testing getPrinterSettings by entity type...');
    const dapurSettings = await apiRequest('/printer-settings?entityType=dapur');
    console.log(`✅ Dapur settings found: ${Array.isArray(dapurSettings) ? dapurSettings.length : 0}`);
    
    const koperasiSettings = await apiRequest('/printer-settings?entityType=koperasi');
    console.log(`✅ Koperasi settings found: ${Array.isArray(koperasiSettings) ? koperasiSettings.length : 0}`);
    
    const sekolahSettings = await apiRequest('/printer-settings?entityType=sekolah');
    console.log(`✅ Sekolah settings found: ${Array.isArray(sekolahSettings) ? sekolahSettings.length : 0}`);
    
    const supplierSettings = await apiRequest('/printer-settings?entityType=supplier');
    console.log(`✅ Supplier settings found: ${Array.isArray(supplierSettings) ? supplierSettings.length : 0}`);
    
    // Test Get Printer Settings by Document Type
    console.log('\n📄 Testing getPrinterSettings by document type...');
    const invoiceSettings = await apiRequest('/printer-settings?documentType=invoice');
    console.log(`✅ Invoice settings found: ${Array.isArray(invoiceSettings) ? invoiceSettings.length : 0}`);
    
    const poSettings = await apiRequest('/printer-settings?documentType=purchase_order');
    console.log(`✅ Purchase Order settings found: ${Array.isArray(poSettings) ? poSettings.length : 0}`);
    
    const soSettings = await apiRequest('/printer-settings?documentType=sales_order');
    console.log(`✅ Sales Order settings found: ${Array.isArray(soSettings) ? soSettings.length : 0}`);
    
    console.log('\n🎉 Printer settings test completed successfully!');
    console.log('✅ Check the numbers above to see if all 42 settings are visible');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error('Error details:', error);
  }
}

// Run the test
testPrinterSettingsAll(); 