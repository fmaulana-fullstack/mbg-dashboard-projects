import { api } from './src/services/apiClient.js';

async function testPrinterSettings() {
  console.log('🔍 Testing Printer Settings...\n');
  
  try {
    // Test Get Printer Settings
    console.log('📋 Testing getPrinterSettings...');
    const settings = await api.get('/printer-settings');
    console.log(`✅ Printer settings found: ${Array.isArray(settings) ? settings.length : 0}`);
    if (Array.isArray(settings) && settings.length > 0) {
      console.log(`   Sample: ${settings[0].documentType || settings[0]._id}`);
    }
    
    // Test Get Printer Settings by Document Type
    console.log('\n📄 Testing getPrinterSettings by document type...');
    const invoiceSettings = await api.get('/printer-settings?documentType=invoice');
    console.log(`✅ Invoice settings found: ${Array.isArray(invoiceSettings) ? invoiceSettings.length : 0}`);
    
    // Test Get Default Printer Setting
    console.log('\n🎯 Testing getDefaultPrinterSetting...');
    try {
      const defaultSetting = await api.get('/printer-settings/default/invoice');
      console.log('✅ Default invoice setting found:', defaultSetting.documentType || defaultSetting._id);
    } catch (error) {
      console.log('⚠️ No default invoice setting found (expected for new users):', error.message);
    }
    
    // Test Create Printer Setting (if we have settings, try to duplicate one)
    if (Array.isArray(settings) && settings.length > 0) {
      const testSetting = settings[0];
      console.log(`\n🧪 Testing duplicatePrinterSetting with: ${testSetting._id}`);
      try {
        const duplicated = await api.post(`/printer-settings/${testSetting._id}/duplicate`, {
          newName: 'Test Duplicate',
          newDocumentType: 'invoice'
        });
        console.log('✅ Setting duplicated successfully:', duplicated.documentType || duplicated._id);
        
        // Clean up - delete the duplicated setting
        console.log('\n🧹 Cleaning up duplicated setting...');
        await api.delete(`/printer-settings/${duplicated._id}`);
        console.log('✅ Duplicated setting deleted');
      } catch (error) {
        console.log('⚠️ Duplicate test failed (expected for some users):', error.message);
      }
    }
    
    console.log('\n🎉 Printer settings test completed!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error('Error details:', error);
  }
}

// Run the test
testPrinterSettings(); 