// const axios = require('axios');

// // Helper: Convert String to Base64
// const toBase64 = (str) => {
//     return Buffer.from(str || '').toString('base64');
// };

// // Helper: Convert Base64 to String
// const fromBase64 = (str) => {
//     if (!str) return null;
//     return Buffer.from(str, 'base64').toString('utf-8');
// };

// const getLanguageById = (lang) => {
//     const language = {
//         "c++": 54,
//         "java": 62,
//         "javascript": 63
//     }
//     return language[lang.toLowerCase()] || 63; // Default to JS if not found
// }

// // ✅ FIXED: Sleep function that actually works with await
// const waiting = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// const submitBatch = async (submissions) => {
//     // 1. Encode source_code, stdin, and expected_output to Base64
//     const encodedSubmissions = submissions.map(sub => ({
//         ...sub,
//         source_code: toBase64(sub.source_code),
//         stdin: toBase64(sub.stdin),
//         expected_output: toBase64(sub.expected_output)
//     }));

//     const options = {
//         method: 'POST',
//         url: 'https://judge0-ce.p.rapidapi.com/submissions/batch',
//         params: {
//             base64_encoded: 'true' // <--- MUST BE TRUE
//         },
//         headers: {
//             'x-rapidapi-key': process.env.JUDGE0_KEY, // Ensure .env has this
//             'x-rapidapi-host': 'judge0-ce.p.rapidapi.com',
//             'Content-Type': 'application/json'
//         },
//         data: {
//             submissions: encodedSubmissions
//         }
//     };

//     try {
//         const response = await axios.request(options);
//         return response.data;
//     } catch (error) {
//         console.error("Error in submitBatch:", error.response?.data || error.message);
//         throw error; // Throw error so controller handles it
//     }
// }

// const submitToken = async (resultToken) => {
//     const options = {
//         method: 'GET',
//         url: 'https://judge0-ce.p.rapidapi.com/submissions/batch',
//         params: {
//             tokens: resultToken.join(","),
//             base64_encoded: 'true', // <--- MUST BE TRUE
//             fields: '*'
//         },
//         headers: {
//             'x-rapidapi-key': process.env.JUDGE0_KEY,
//             'x-rapidapi-host': 'judge0-ce.p.rapidapi.com'
//         }
//     };

//     // Polling Logic
//     while (true) {
//         try {
//             const response = await axios.request(options);
//             const result = response.data;

//             // Check if all submissions are finished (Status ID > 2 means processed)
//             // 1: In Queue, 2: Processing, 3: Accepted, 4: Wrong Answer, etc.
//             const IsResultObtained = result.submissions.every((r) => r.status_id > 2);

//             if (IsResultObtained) {
//                 // 2. DECODE the Base64 results back to readable text
//                 const decodedSubmissions = result.submissions.map(sub => ({
//                     ...sub,
//                     stdout: fromBase64(sub.stdout),
//                     stderr: fromBase64(sub.stderr),
//                     compile_output: fromBase64(sub.compile_output),
//                     message: fromBase64(sub.message)
//                 }));

//                 return decodedSubmissions;
//             }

//             // Wait 2 seconds before retrying to avoid hitting API rate limits
//             console.log("Waiting for Judge0 results...");
//             await waiting(2000);

//         } catch (error) {
//             console.error("Error in submitToken:", error.response?.data || error.message);
//             // Break loop on fatal error to prevent infinite loop
//             throw error;
//         }
//     }
// }

// module.exports = { getLanguageById, submitBatch, submitToken };



const axios = require('axios');

const getLanguageById = (lang)=>{
    const language = {
        "c++":54,
        "java":62,
        "javascript":63
    }
    return language[lang.toLowerCase()];
}

const submitBatch = async (submissions)=>{
const options = {
  method: 'POST',
  url: 'https://judge0-ce.p.rapidapi.com/submissions/batch',
  params: {
    base64_encoded: 'false'
  },
  headers: {
    'x-rapidapi-key': process.env.JUDGE0_KEY,
    'x-rapidapi-host': 'judge0-ce.p.rapidapi.com',
    'Content-Type': 'application/json'
  },
  data: {
    submissions
  }
};

async function fetchData() {
	try {
		const response = await axios.request(options);
		return response.data;
	} catch (error) {
		console.error(error);
	}
}

 return await fetchData();

}


const waiting = async(timer)=>{
  setTimeout(()=>{
    return 1;
  },timer);
}

// ["db54881d-bcf5-4c7b-a2e3-d33fe7e25de7","ecc52a9b-ea80-4a00-ad50-4ab6cc3bb2a1","1b35ec3b-5776-48ef-b646-d5522bdeb2cc"]

const submitToken = async(resultToken)=>{

const options = {
  method: 'GET',
  url: 'https://judge0-ce.p.rapidapi.com/submissions/batch',
  params: {
    tokens: resultToken.join(","),
    base64_encoded: 'false',
    fields: '*'
  },
  headers: {
    'x-rapidapi-key': process.env.JUDGE0_KEY,
    'x-rapidapi-host': 'judge0-ce.p.rapidapi.com'
  }
};

async function fetchData() {
	try {
		const response = await axios.request(options);
		return response.data;
	} catch (error) {
		console.error(error);
	}
}


 while(true){

 const result =  await fetchData();

  const IsResultObtained =  result.submissions.every((r)=>r.status_id>2);

  if(IsResultObtained)
    return result.submissions;

  
  await waiting(1000);
}



}


module.exports = {getLanguageById,submitBatch,submitToken};