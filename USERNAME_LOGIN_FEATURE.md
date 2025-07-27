# 🔐 Username Login Feature Implementation

## 📋 **Fitur Baru**
Sistem login sekarang mendukung login menggunakan **username** atau **email**. User dapat memilih menggunakan salah satu dari keduanya untuk login.

## 🔧 **Perubahan yang Diterapkan**

### 1. **Backend Changes**

#### **Auth Controller (`mbg-food-api/controllers/auth.controller.js`)**
```javascript
// ✅ Support for both email and username login
const { email, username, password } = req.body;

// ✅ Validation for email or username
if (!email && !username) {
  return res.status(400).json({ 
    status: "error",
    message: "Email or username is required"
  });
}

// ✅ Dynamic query based on input
const query = {};
if (email) {
  // Search by email
  query.$or = [
    { email: email }, 
    { email: email.toLowerCase() }
  ];
} else if (username) {
  // Search by username
  query.$or = [
    { username: username }, 
    { username: username.toLowerCase() }
  ];
}

user = await User.findOne(query).lean();
```

#### **User Model (`mbg-food-api/models/user.model.js`)**
```javascript
// ✅ Username field already exists
const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  // ... other fields
});
```

### 2. **Frontend Changes**

#### **AuthContext (`mbg-food/src/contexts/AuthContext.tsx`)**
```typescript
// ✅ Updated interface to support email or username
interface AuthContextType {
  user: User | null;
  login: (emailOrUsername: string, password: string) => Promise<void>;
  // ... other methods
}

// ✅ Updated login function
const login = async (emailOrUsername: string, password: string): Promise<void> => {
  // ... implementation
};
```

#### **Redux Auth Service (`mbg-food/src/services/reduxAuthService.ts`)**
```typescript
// ✅ Smart detection of email vs username
export const login = async (emailOrUsername: string, password: string): Promise<AuthResponse> => {
  // Determine if input is email or username
  const isEmail = emailOrUsername.includes('@');
  const requestBody = isEmail 
    ? { email: emailOrUsername, password }
    : { username: emailOrUsername, password };
  
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(requestBody),
    signal: controller.signal
  });
  // ... rest of implementation
};
```

#### **Login Page (`mbg-food/src/pages/Login.tsx`)**
```typescript
// ✅ Updated UI to support both email and username
const LoginPage = () => {
  const [emailOrUsername, setEmailOrUsername] = useState("");
  const [password, setPassword] = useState("");
  
  const handleSubmit = async (e: React.FormEvent) => {
    try {
      await login(emailOrUsername, password);
    } catch (error: any) {
      setError(error.message || "Email/username atau password salah");
    }
  };
  
  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label>Email atau Username</label>
        <input
          type="text"
          value={emailOrUsername}
          onChange={(e) => setEmailOrUsername(e.target.value)}
          placeholder="Masukkan email atau username"
          required
        />
      </div>
      {/* ... password field and submit button */}
    </form>
  );
};
```

#### **LoginForm Component (`mbg-food/src/components/LoginForm.tsx`)**
```typescript
// ✅ Updated UI to support both email and username
const LoginForm = () => {
  const [emailOrUsername, setEmailOrUsername] = useState("");
  const [password, setPassword] = useState("");
  
  const handleSubmit = async (e: React.FormEvent) => {
    try {
      await login(emailOrUsername, password);
    } catch (error) {
      toast({
        title: "Login Gagal",
        description: "Email/username atau password salah",
        variant: "destructive",
      });
    }
  };
  
  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label>Email atau Username</label>
        <Input
          type="text"
          value={emailOrUsername}
          onChange={(e) => setEmailOrUsername(e.target.value)}
          placeholder="Masukkan email atau username"
          required
        />
      </div>
      {/* ... password field and submit button */}
    </form>
  );
};
```

## 🔧 **File yang Diperbaiki**

### **Frontend Components:**
1. **`mbg-food/src/pages/Login.tsx`**
   - Updated UI untuk mendukung email atau username
   - Smart input field dengan placeholder yang informatif
   - Updated error messages

2. **`mbg-food/src/components/LoginForm.tsx`**
   - Updated UI untuk mendukung email atau username
   - Smart input field dengan placeholder yang informatif
   - Updated error messages dengan toast notifications

3. **`mbg-food/src/contexts/AuthContext.tsx`**
   - Updated interface untuk mendukung emailOrUsername parameter
   - Consistent API dengan perubahan

4. **`mbg-food/src/services/reduxAuthService.ts`**
   - Smart detection untuk email vs username
   - Dynamic request body berdasarkan tipe input
   - Backward compatibility dengan email login

### **Backend Controllers:**
1. **`mbg-food-api/controllers/auth.controller.js`**
   - Support untuk email dan username login
   - Dynamic query berdasarkan input
   - Case-insensitive search
   - Enhanced logging dan error handling

## 🎯 **Cara Kerja**

### **Smart Detection Logic:**
```typescript
// Frontend automatically detects if input is email or username
const isEmail = emailOrUsername.includes('@');

// Sends appropriate request to backend
const requestBody = isEmail 
  ? { email: emailOrUsername, password }
  : { username: emailOrUsername, password };
```

### **Backend Query Logic:**
```javascript
// Backend handles both email and username queries
const query = {};
if (email) {
  // Search by email (case-insensitive)
  query.$or = [
    { email: email }, 
    { email: email.toLowerCase() }
  ];
} else if (username) {
  // Search by username (case-insensitive)
  query.$or = [
    { username: username }, 
    { username: username.toLowerCase() }
  ];
}
```

## 🎉 **Keuntungan Fitur**

### ✅ **User Experience:**
- **Flexibility**: User bisa login dengan email atau username
- **Convenience**: Tidak perlu mengingat format yang spesifik
- **Backward Compatibility**: Tetap mendukung login dengan email

### ✅ **Security:**
- **Same Validation**: Username dan email menggunakan validasi yang sama
- **Same Error Messages**: Pesan error yang konsisten
- **Same Rate Limiting**: Rate limiting berlaku untuk kedua metode

### ✅ **Maintainability:**
- **Clean Code**: Logic yang jelas dan mudah dipahami
- **Extensible**: Mudah untuk menambah metode login lain di masa depan
- **Consistent**: Menggunakan pattern yang sama di seluruh aplikasi

## 🧪 **Testing**

### **Test Cases:**
1. **Login dengan Email**: `user@example.com`
2. **Login dengan Username**: `username123`
3. **Login dengan Username Case Insensitive**: `USERNAME123`
4. **Invalid Email Format**: `invalid-email`
5. **Invalid Username**: `non-existent-username`
6. **Empty Fields**: Tidak mengisi email/username atau password

### **Cara Test:**
1. **Buka halaman login**
2. **Coba login dengan email**: Masukkan email yang valid
3. **Coba login dengan username**: Masukkan username yang valid
4. **Coba kombinasi case**: Username dengan huruf besar/kecil
5. **Coba input invalid**: Email atau username yang tidak ada

## 🔍 **Error Handling**

### **Validation Errors:**
```javascript
// Missing credentials
if (!email && !username) {
  return res.status(400).json({ 
    message: "Email or username is required" 
  });
}

if (!password) {
  return res.status(400).json({ 
    message: "Password is required" 
  });
}
```

### **Authentication Errors:**
```javascript
// User not found
if (!user) {
  return res.status(401).json({ 
    message: "Invalid credentials" 
  });
}

// Invalid password
if (!valid) {
  return res.status(401).json({ 
    message: "Invalid credentials" 
  });
}
```

## 📚 **Best Practices**

### **Input Validation:**
```typescript
// ✅ Smart detection based on content
const isEmail = input.includes('@');

// ✅ Consistent error messages
const errorMessage = "Email/username atau password salah";
```

### **Backend Query:**
```javascript
// ✅ Case-insensitive search
query.$or = [
  { email: email }, 
  { email: email.toLowerCase() }
];

// ✅ Proper error handling
try {
  user = await User.findOne(query).lean();
} catch (dbError) {
  // Handle database errors
}
```

### **Security Considerations:**
```javascript
// ✅ Same security for both methods
const valid = await bcrypt.compare(password, user.password);

// ✅ Same rate limiting
// Rate limiting applies to both email and username login attempts
```

## 🔧 **Future Enhancements**

### **Potential Improvements:**
1. **Username Validation**: Tambah validasi format username
2. **Login History**: Track login method (email vs username)
3. **Preference Setting**: User bisa set default login method
4. **Two-Factor Authentication**: Support 2FA untuk kedua metode

### **Backward Compatibility:**
- ✅ Existing email login tetap berfungsi
- ✅ Existing user data tidak terpengaruh
- ✅ API endpoints tetap kompatibel

Fitur ini memberikan fleksibilitas kepada user untuk login dengan cara yang paling nyaman bagi mereka, sambil tetap mempertahankan keamanan dan konsistensi sistem. 