export default defineAppConfig({
  barangay: {
    name: 'Barangay San Isidro',
    location: 'Sample City, Philippines',
    officeHours: 'Monday to Friday, 8:00 AM - 5:00 PM',
    address: 'Barangay Hall, Rizal Street, Barangay San Isidro',
    hotlines: [
      { label: 'Barangay Hall', number: '(02) 8000-0000' },
      { label: 'Barangay Tanod', number: '0900 000 0001' },
      { label: 'Health Center', number: '0900 000 0002' },
      { label: 'National Emergency Hotline', number: '911' }
    ],
    officials: [
      { position: 'Punong Barangay', name: 'Hon. Maria Santos' },
      { position: 'Barangay Kagawad', name: 'Hon. Jose Reyes' },
      { position: 'Barangay Kagawad', name: 'Hon. Ana Bautista' },
      { position: 'SK Chairperson', name: 'Hon. Carlo Mendoza' },
      { position: 'Barangay Secretary', name: 'Liza Ramos' },
      { position: 'Barangay Treasurer', name: 'Ramon Garcia' }
    ]
  }
})
