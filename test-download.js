const downloader = require("./services/downloader");

(async()=>{

const file=await downloader.downloadPDF(
"https://ptu.ac.in/wp-content/uploads/2026/07/847-POD-Expert-Talk-Stacks-to-system-design.pdf"
);

console.log(file);

})();