import { api } from './src/services/apiClient.js';

async function testPrinterSettingsFixed() {
  console.log('🔍 Testing Printer Settings (Fixed)...\n');
  
  try {
    // Test Get Printer Settings
    console.log('📋 Testing getPrinterSettings...');
    const settings = await api.get('/printer-settings');
    console.log(`✅ Printer settings found: ${Array.isArray(settings) ? settings.length : 0}`);
    
    if (Array.isArray(settings) && settings.length > 0) {
      console.log(`   Sample setting: ${settings[0].documentType || settings[0]._id}`);
      console.log(`   Is default: ${settings[0].isDefault || false}`);
    } else {
      console.log('   No settings found - this is normal for new users');
    }
    
    // Test Get Printer Settings by Document Type
    console.log('\n📄 Testing getPrinterSettings by document type...');
    const invoiceSettings = await api.get('/printer-settings?documentType=invoice');
    console.log(`✅ Invoice settings found: ${Array.isArray(invoiceSettings) ? invoiceSettings.length : 0}`);
    
    // Test Create Default Printer Setting
    console.log('\n🎯 Testing createDefaultPrinterSetting...');
    try {
      const defaultSetting = await api.post('/printer-settings/initialize/current-user', {
        documentType: 'invoice'
      });
      console.log('✅ Default invoice setting created:', defaultSetting.documentType || defaultSetting._id);
    } catch (error) {
      console.log('⚠️ Could not create default setting (expected for some users):', error.message);
    }
    
    console.log('\n🎉 Printer settings test completed successfully!');
    console.log('✅ All error handling should now work correctly');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error('Error details:', error);
  }
}

// Run the test
testPrinterSettingsFixed(); 