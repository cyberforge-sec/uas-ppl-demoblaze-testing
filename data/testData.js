// Data uji — dibuat unik per run agar tidak bentrok akun "This user already exist."
function uniqueUser(prefix = 'qa') {
  const stamp = Date.now().toString().slice(-8);
  const rand = Math.floor(Math.random() * 900 + 100);
  return {
    username: `${prefix}_${stamp}_${rand}`,
    password: 'Ppl@2026!',
  };
}

const validOrder = {
  name: 'Adiva Dwi Aprianto',
  country: 'Indonesia',
  city: 'Cilacap',
  card: '1234567812345678',
  month: '12',
  year: '2028',
};

const validContact = {
  email: 'adivarks.stu@pnc.ac.id',
  name: 'Adiva Dwi Aprianto',
  message: 'Halo, saya ingin bertanya tentang produk Samsung galaxy s6.',
};

module.exports = { uniqueUser, validOrder, validContact };
