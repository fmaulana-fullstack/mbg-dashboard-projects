# User Profile Feature

## Fitur Baru
Menambahkan fitur profil user yang dapat diakses dengan mengklik bagian user di footer sidebar.

## Komponen yang Dibuat

### 1. UserProfile Component (`src/components/UserProfile.tsx`)
Komponen modal yang menampilkan informasi detail user dengan fitur-fitur:

#### Informasi yang Ditampilkan:
- **Informasi Pribadi**:
  - Email
  - Telepon (jika tersedia)
  - Alamat (jika tersedia)

- **Informasi Entitas**:
  - Nama Entitas
  - Tipe Entitas (Sekolah, Koperasi, Dapur, Supplier, Operasional)
  - Entity ID

- **Informasi Akun**:
  - Tanggal bergabung
  - Status akun (Aktif/Tidak Aktif)
  - Permissions (maksimal 3 ditampilkan + indicator untuk yang lain)

#### Fitur UI:
- **Avatar**: Inisial user dengan gradient background
- **Badge Role**: Warna berbeda untuk setiap role
- **Badge Entity Type**: Label untuk tipe entitas
- **Separator**: Pemisah antar section
- **Action Buttons**: Edit Profil dan Logout

### 2. AppSidebar Updates (`src/components/AppSidebar.tsx`)
Update pada sidebar untuk menambahkan fitur profil:

#### Perubahan:
- **Import UserProfile**: Menambahkan import komponen UserProfile
- **State Management**: Menambahkan `showProfile` state
- **Click Handler**: Menambahkan `handleProfileClick` function
- **Footer Update**: Mengubah footer menjadi clickable dengan hover effect
- **Modal Integration**: Menambahkan conditional rendering untuk modal profil

## Cara Penggunaan

### 1. Akses Profil
1. Klik pada bagian user di footer sidebar (area dengan avatar dan nama user)
2. Modal profil akan muncul dengan overlay background

### 2. Navigasi Modal
- **Close**: Klik tombol X di pojok kanan atas atau klik di luar modal
- **Edit Profil**: Klik tombol "Edit Profil" (fitur akan segera tersedia)
- **Logout**: Klik tombol "Logout" untuk keluar dari aplikasi

### 3. Responsive Design
- Modal responsive untuk berbagai ukuran layar
- Scrollable content untuk layar kecil
- Proper z-index untuk overlay

## Fitur UI/UX

### 1. Visual Design
- **Gradient Avatar**: Background gradient biru-ungu dengan inisial user
- **Card Layout**: Clean card design dengan proper spacing
- **Icon Integration**: Lucide icons untuk setiap section
- **Color Coding**: Badge dengan warna berbeda untuk role dan status

### 2. Interactive Elements
- **Hover Effects**: Footer sidebar memiliki hover effect
- **Click Feedback**: Visual feedback saat mengklik
- **Smooth Transitions**: Transisi halus untuk modal dan hover

### 3. Information Hierarchy
- **Sectioned Content**: Informasi dibagi menjadi 3 section utama
- **Clear Labels**: Label yang jelas untuk setiap informasi
- **Fallback Values**: Menampilkan "N/A" untuk data yang tidak tersedia

## Technical Implementation

### 1. TypeScript Support
- Proper interface untuk props
- Type checking untuk user data
- Optional chaining untuk field yang mungkin tidak tersedia

### 2. State Management
- Local state untuk modal visibility
- Integration dengan AuthContext untuk user data
- Proper cleanup dan error handling

### 3. Accessibility
- Proper ARIA labels
- Keyboard navigation support
- Focus management

## Future Enhancements

### 1. Edit Profile Feature
- Form untuk mengedit informasi user
- Image upload untuk avatar
- Password change functionality

### 2. Additional Information
- Activity log
- Login history
- System preferences

### 3. Advanced Features
- Profile picture upload
- Theme preferences
- Notification settings

## Testing

### 1. Manual Testing
- Klik footer sidebar untuk membuka profil
- Test close modal dengan berbagai cara
- Test logout functionality
- Test responsive behavior

### 2. Edge Cases
- User tanpa email
- User tanpa permissions
- User dengan data minimal
- Network error handling

## Dependencies
- `@/contexts/AuthContext` - Untuk user data dan logout
- `@/components/ui/*` - UI components (Button, Card, Badge, Separator)
- `lucide-react` - Icons
- `react-router-dom` - Navigation

## Notes
- Fitur edit profil masih dalam development
- Modal menggunakan fixed positioning dengan overlay
- Proper error handling untuk logout functionality
- Responsive design untuk mobile dan desktop 