console.log(this);

const user = {
  name: "Candra",
  sayHello() {
    console.log("Hi, saya " + this.name);
  },
};

user.sayHello();

function test() {
  console.log(this);
}

test();

function ambilData() {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const sukses = true;
      if (sukses) {
        resolve("Data berhasil diambil dari server ✅");
      } else {
        reject("Gagal ambil data ❌");
      }
    }, 2000);
  });
}

ambilData()
  .then((data) => console.log(data))
  .catch((err) => console.error(err));

const input = {
  code: 200,
  msg: "oke",
  data: [
    { id: 14, name: "building.create" },
    { id: 16, name: "building.delete" },
    { id: 15, name: "building.edit" },
    { id: 13, name: "building.index" },
    { id: 33, name: "dashboard.index" },
    { id: 18, name: "energy.create" },
    { id: 20, name: "energy.delete" },
    { id: 19, name: "energy.edit" },
  ],
};

function parseName(item) {
  const [group, action] = item.name.split(".");
  return {
    id: item.id,
    name: action.charAt(0).toUpperCase() + action.slice(1),
    html_id: item.name,
  };
}

const output = {
  code: input.code,
  msg: input.msg,
  data: {},
};

input.data.forEach((item) => {
  const [group] = item.name.split(".");
  const groupKey = group.charAt(0).toUpperCase() + group.slice(1);

  if (!output.data[groupKey]) {
    output.data[groupKey] = [];
  }

  output.data[groupKey].push(parseName(item));
});

console.log(output);

// Function utilitas: fetch current temperature (°C) dari AccuWeather

const ACCUWEATHER_API_KEY = "YOUR_API_KEY_HERE"; // ganti dengan API key kamu
const BASE_URL = "https://dataservice.accuweather.com";

async function getLocationKey(cityName) {
  // Cari locationKey berdasar nama kota
  const url = `${BASE_URL}/locations/v1/cities/search?apikey=${ACCUWEATHER_API_KEY}&q=${encodeURIComponent(
    cityName
  )}`;

  const resp = await fetch(url);
  if (!resp.ok) {
    throw new Error(`Gagal mencari kota: ${resp.status} ${resp.statusText}`);
  }
  const cities = await resp.json();
  if (!cities.length) {
    throw new Error(`Kota "${cityName}" tidak ditemukan`);
  }
  // Ambil kota pertama
  return cities[0].Key;
}

async function getCurrentTemperatureCelsius(cityName) {
  try {
    const locationKey = await getLocationKey(cityName);
    const url = `${BASE_URL}/currentconditions/v1/${locationKey}?apikey=${ACCUWEATHER_API_KEY}&details=false`;
    const resp = await fetch(url);
    if (!resp.ok) {
      throw new Error(
        `Gagal mengambil kondisi cuaca: ${resp.status} ${resp.statusText}`
      );
    }
    const data = await resp.json();
    if (!data.length) {
      throw new Error("Data kondisi cuaca kosong");
    }
    const current = data[0];
    const tempC = current.Temperature.Metric.Value;
    return tempC;
  } catch (error) {
    console.error("Error mendapatkan suhu:", error);
    throw error;
  }
}

getCurrentTemperatureCelsius("Jakarta")
  .then((temp) => {
    console.log(`Suhu hari ini di Jakarta: ${temp}°C`);
  })
  .catch((err) => {
    console.log("Terjadi kesalahan:", err.message);
  });

const invalidFeedbacks = document.querySelectorAll(".invalid-feedback");

invalidFeedbacks.forEach((div, index) => {
  div.textContent = `Error message ${index + 1}: Input tidak valid!`;
});

const CACHE_NAME = "my-cache-v1";
const ASSETS_TO_CACHE = ["/", "/index.html", "/styles.css", "/app.js"];

self.addEventListener("install", (event) => {
  console.log("Service Worker: Installing...");
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log("Service Worker: Caching Assets");
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
});

self.addEventListener("activate", (event) => {
  console.log("Service Worker: Activated");
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      );
    })
  );
});

self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      return cachedResponse || fetch(event.request);
    })
  );
});
