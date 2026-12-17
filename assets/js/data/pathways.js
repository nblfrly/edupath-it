/** Data jalur karier IT (data contoh). */
const RAW = [
  ['web', 'Web Development', 'Membangun situs dan aplikasi web dari sisi tampilan maupun server.',
    ['HTML/CSS', 'JavaScript', 'Git', 'API', 'Database', 'Deployment'],
    ['Frontend Developer', 'Backend Developer', 'Fullstack Developer']],
  ['mobile', 'Mobile Development', 'Membuat aplikasi untuk perangkat Android dan iOS.',
    ['Kotlin/Swift', 'Flutter', 'UI mobile', 'REST API', 'Git', 'Publikasi aplikasi'],
    ['Android Developer', 'iOS Developer', 'Flutter Developer']],
  ['data', 'Data Science', 'Mengolah dan menganalisis data untuk menemukan wawasan.',
    ['Python', 'SQL', 'Statistika', 'Visualisasi', 'Excel', 'Storytelling data'],
    ['Data Analyst', 'Data Scientist', 'BI Analyst']],
  ['ai', 'AI & Machine Learning', 'Merancang model yang belajar dari data.',
    ['Python', 'Matematika', 'Machine learning', 'Deep learning', 'MLOps', 'Eksperimen'],
    ['ML Engineer', 'AI Engineer', 'Research Assistant']],
  ['ux', 'UI/UX Design', 'Merancang pengalaman dan antarmuka produk digital.',
    ['Riset pengguna', 'Wireframe', 'Prototipe', 'Figma', 'Design system', 'Uji kegunaan'],
    ['UI Designer', 'UX Researcher', 'Product Designer']],
  ['sec', 'Cyber Security', 'Melindungi sistem dan data dari ancaman.',
    ['Jaringan', 'Linux', 'Kriptografi', 'Pentest', 'Analisis log', 'Respons insiden'],
    ['Security Analyst', 'Pentester', 'SOC Analyst']],
  ['cloud', 'Cloud & DevOps', 'Mengelola infrastruktur dan alur rilis perangkat lunak.',
    ['Linux', 'Docker', 'CI/CD', 'Cloud (AWS/GCP)', 'Monitoring', 'Scripting'],
    ['DevOps Engineer', 'Cloud Engineer', 'SRE']],
  ['qa', 'Quality Assurance', 'Memastikan kualitas perangkat lunak lewat pengujian.',
    ['Test case', 'Pengujian manual', 'Otomasi tes', 'Bug report', 'API testing', 'Agile'],
    ['QA Tester', 'QA Automation', 'Test Engineer']],
  ['net', 'Networking & Infrastructure', 'Merancang, mengelola, dan memelihara jaringan komputer serta infrastruktur TI.',
    ['TCP/IP', 'Routing & Switching', 'Linux', 'Network Security', 'Monitoring', 'Troubleshooting'],
    ['Network Engineer', 'System Administrator', 'Network Administrator']],
  ['db', 'Database & Data Engineering', 'Merancang, mengelola, dan memproses data agar tersimpan, terintegrasi, dan mudah digunakan.',
    ['SQL', 'Database Design', 'PostgreSQL/MySQL', 'Data Modeling', 'ETL/ELT', 'Backup & Recovery'],
    ['Database Administrator', 'Database Engineer', 'Data Engineer']],
];

export const PATHWAYS = RAW.map(([id, nama, desc, skill, posisi]) => ({ id, nama, desc, skill, posisi }));

export const findPathway = (id) => PATHWAYS.find((p) => p.id === id);
export const pathwayName = (id) => findPathway(id)?.nama || '-';

/** <option> untuk select jalur. */
export const pathwayOptions = ({ selected = '', placeholder = 'Pilih jalur' } = {}) =>
  `<option value="">${placeholder}</option>` +
  PATHWAYS.map((p) => `<option value="${p.id}" ${selected === p.id ? 'selected' : ''}>${p.nama}</option>`).join('');
