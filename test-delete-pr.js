const { api } = require('./src/services/apiClient');

async function testDeletePR() {
  try {
    console.log('🔍 Testing Delete Purchase Request...');
    
    // First, get all PRs to see what's available
    console.log('📋 Getting all purchase requests...');
    const prs = await api.get('/purchaseRequests');
    console.log(`Found ${Array.isArray(prs) ? prs.length : 0} purchase requests`);
    
    if (Array.isArray(prs) && prs.length > 0) {
      const testPR = prs[0];
      console.log(`🧪 Testing delete with PR: ${testPR._id} (${testPR.prNumber})`);
      
      // Test delete
      console.log('🗑️ Attempting to delete PR...');
      await api.delete(`/purchaseRequests/${testPR._id}`);
      console.log('✅ Delete successful!');
      
      // Verify deletion
      console.log('🔍 Verifying deletion...');
      const remainingPRs = await api.get('/purchaseRequests');
      console.log(`Remaining PRs: ${Array.isArray(remainingPRs) ? remainingPRs.length : 0}`);
      
    } else {
      console.log('⚠️ No purchase requests found to test deletion');
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error('Error details:', error);
  }
}

// Run the test
testDeletePR(); 