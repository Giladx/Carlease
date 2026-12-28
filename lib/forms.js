export const states = [
  ['FL', 'Florida'], ['AL', 'Alabama'], ['AK', 'Alaska'], ['AZ', 'Arizona'], ['AR', 'Arkansas'],
  ['CA', 'California'], ['CO', 'Colorado'], ['CT', 'Connecticut'], ['DE', 'Delaware'], ['GA', 'Georgia'],
  ['HI', 'Hawaii'], ['ID', 'Idaho'], ['IL', 'Illinois'], ['IN', 'Indiana'], ['IA', 'Iowa'], ['KS', 'Kansas'],
  ['KY', 'Kentucky'], ['LA', 'Louisiana'], ['ME', 'Maine'], ['MD', 'Maryland'], ['MA', 'Massachusetts'],
  ['MI', 'Michigan'], ['MN', 'Minnesota'], ['MS', 'Mississippi'], ['MO', 'Missouri'], ['MT', 'Montana'],
  ['NE', 'Nebraska'], ['NV', 'Nevada'], ['NH', 'New Hampshire'], ['NJ', 'New Jersey'], ['NM', 'New Mexico'],
  ['NY', 'New York'], ['NC', 'North Carolina'], ['ND', 'North Dakota'], ['OH', 'Ohio'], ['OK', 'Oklahoma'],
  ['OR', 'Oregon'], ['PA', 'Pennsylvania'], ['RI', 'Rhode Island'], ['SC', 'South Carolina'], ['SD', 'South Dakota'],
  ['TN', 'Tennessee'], ['TX', 'Texas'], ['UT', 'Utah'], ['VT', 'Vermont'], ['VA', 'Virginia'], ['WA', 'Washington'],
  ['WV', 'West Virginia'], ['WI', 'Wisconsin'], ['WY', 'Wyoming']
];

const text = (key, label, options = {}) => ({ key, label, type: 'text', ...options });
const select = (key, label, options = [], props = {}) => ({ key, label, type: 'select', options, ...props });

const personalSections = [
  { title: 'Personal information', fields: [
    text('firstName', 'First name', { required: true }), text('middleName', 'Middle name'), text('lastName', 'Last name', { required: true }),
    text('suffix', 'Suffix'), text('dateOfBirth', 'Date of birth', { type: 'date', required: true }), text('ssn', 'Social Security number', { required: true }),
    text('driversLicense', "Driver's license number", { required: true }), select('licenseState', "Driver's license state", states, { required: true })
  ] },
  { title: 'Contact information', fields: [
    text('email', 'Email address', { type: 'email', required: true }), text('phone', 'Primary phone', { type: 'tel', required: true }), text('alternatePhone', 'Alternate phone', { type: 'tel' })
  ] },
  { title: 'Current address', fields: [
    text('address', 'Street address', { required: true, wide: true }), text('city', 'City', { required: true }), select('state', 'State', states, { required: true }),
    text('zipCode', 'ZIP code', { required: true }), select('residenceType', 'Residence type', ['Own', 'Rent', 'Other'], { required: true }),
    text('monthlyPayment', 'Monthly payment'), text('timeAtAddress', 'Time at address')
  ] },
  { title: 'Employment', fields: [
    select('employmentStatus', 'Employment status', ['Employed', 'Self-employed', 'Retired', 'Other'], { required: true }), text('employer', 'Employer'),
    text('occupation', 'Occupation'), text('employerPhone', 'Employer phone', { type: 'tel' }), text('timeEmployed', 'Time employed'), text('grossIncome', 'Gross monthly income'),
    text('employerAddress', 'Employer address', { wide: true })
  ] },
  { title: 'Vehicle preferences', fields: [
    text('vehicleMake', 'Preferred make'), text('vehicleModel', 'Preferred model'), text('vehicleYear', 'Preferred year', { type: 'number' }), select('desiredTerm', 'Desired lease term', ['24 months', '27 months', '30 months', '36 months', '39 months'])
  ] },
  { title: 'Anything else?', fields: [{ key: 'comments', label: 'Comments or questions', type: 'textarea', wide: true }] }
];

const businessSections = [
  { title: 'Business information', fields: [
    text('businessName', 'Legal business name', { required: true, wide: true }), text('dba', 'DBA / trade name'), text('ein', 'EIN', { required: true }),
    select('businessType', 'Business type', ['Corporation', 'LLC', 'Partnership', 'Sole proprietorship', 'Other'], { required: true }), text('yearEstablished', 'Year established', { type: 'number' }), text('industry', 'Industry'), text('annualRevenue', 'Annual revenue')
  ] },
  { title: 'Business contact', fields: [
    text('businessEmail', 'Business email', { type: 'email', required: true }), text('businessPhone', 'Business phone', { type: 'tel', required: true }), text('businessFax', 'Fax'), text('website', 'Website')
  ] },
  { title: 'Business address', fields: [
    text('businessAddress', 'Street address', { required: true, wide: true }), text('businessCity', 'City', { required: true }), select('businessState', 'State', states, { required: true }), text('businessZip', 'ZIP code', { required: true })
  ] },
  { title: 'Guarantor / primary contact', fields: [
    text('contactFirstName', 'First name', { required: true }), text('contactLastName', 'Last name', { required: true }), text('contactTitle', 'Title'), text('contactDOB', 'Date of birth', { type: 'date' }), text('contactSSN', 'Social Security number'), text('contactEmail', 'Email', { type: 'email', required: true }), text('contactPhone', 'Phone', { type: 'tel', required: true }), text('ownershipPercent', 'Ownership percentage')
  ] },
  { title: 'Guarantor address', fields: [text('guarantorAddress', 'Street address', { wide: true }), text('guarantorCity', 'City'), select('guarantorState', 'State', states), text('guarantorZip', 'ZIP code')] },
  { title: 'Vehicle preferences', fields: [text('vehicleMake', 'Preferred make'), text('vehicleModel', 'Preferred model'), text('vehicleYear', 'Preferred year', { type: 'number' }), text('numberOfVehicles', 'Number of vehicles', { type: 'number' }), select('desiredTerm', 'Desired lease term', ['24 months', '27 months', '30 months', '36 months', '39 months'])] },
  { title: 'Business use', fields: [text('businessPurpose', 'How will the vehicle(s) be used?', { wide: true, type: 'textarea' }), text('comments', 'Comments or questions', { wide: true, type: 'textarea' })] }
];

const applicantFields = (prefix) => [
  text(`${prefix}FirstName`, 'First name', { required: true }), text(`${prefix}MiddleName`, 'Middle name'), text(`${prefix}LastName`, 'Last name', { required: true }),
  text(`${prefix}DOB`, 'Date of birth', { type: 'date', required: true }), text(`${prefix}SSN`, 'Social Security number', { required: true }), text(`${prefix}DL`, "Driver's license number"),
  select(`${prefix}State`, 'State', states), text(`${prefix}Email`, 'Email address', { type: 'email', required: true }), text(`${prefix}Phone`, 'Phone', { type: 'tel', required: true }),
  text(`${prefix}Address`, 'Street address', { wide: true }), text(`${prefix}City`, 'City'), text(`${prefix}Zip`, 'ZIP code')
];

const jointSections = [
  { title: 'Primary applicant', fields: applicantFields('primary') },
  { title: 'Co-applicant', fields: applicantFields('co') },
  { title: 'Vehicle preferences', fields: [text('vehicleMake', 'Preferred make'), text('vehicleModel', 'Preferred model'), text('vehicleYear', 'Preferred year', { type: 'number' }), select('desiredTerm', 'Desired lease term', ['24 months', '27 months', '30 months', '36 months', '39 months'])] },
  { title: 'Anything else?', fields: [{ key: 'comments', label: 'Comments or questions', type: 'textarea', wide: true }] }
];

export const applicationConfigs = {
  personal: { title: 'Personal credit application', description: 'Tell us a little about yourself and the vehicle you want. A lease specialist will follow up shortly.', formType: 'Personal Credit Application', emailKey: 'email', sections: personalSections },
  business: { title: 'Business credit application', description: 'A streamlined path to the vehicles your business needs, with one point of contact from start to delivery.', formType: 'Business Credit Application', emailKey: 'businessEmail', sections: businessSections },
  joint: { title: 'Joint credit application', description: 'Apply with a co-applicant so we can review the strongest picture of your shared application.', formType: 'Joint Credit Application', emailKey: 'primaryEmail', sections: jointSections }
};

export function flattenFields(values) {
  return Object.fromEntries(Object.entries(values).filter(([, value]) => value !== '' && value !== undefined && value !== null));
}
