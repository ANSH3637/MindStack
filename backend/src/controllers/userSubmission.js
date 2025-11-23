const Problem = require("../models/problem");
const Submission = require("../models/submission");
const User = require("../models/user");
const {getLanguageById,submitBatch,submitToken} = require("../utils/problemUtility");

// const submitCode = async (req,res)=>{
   
//     // 
//     try{
      
//        const userId = req.result._id;
//        const problemId = req.params.id;

//        let {code,language} = req.body;

//       if(!userId||!code||!problemId||!language)
//         return res.status(400).send("Some field missing");
      

//       if(language==='cpp')
//         language='c++'
      
//       console.log(language);
      
//     //    Fetch the problem from database
//        const problem =  await Problem.findById(problemId);
//     //    testcases(Hidden)
    
//     //   Kya apne submission store kar du pehle....
//     const submittedResult = await Submission.create({
//           userId,
//           problemId,
//           code,
//           language,
//           status:'pending',
//           testCasesTotal:problem.hiddenTestCases.length
//      })

//     //    Judge0 code ko submit karna hai
    
//     const languageId = getLanguageById(language);
   
//     const submissions = problem.hiddenTestCases.map((testcase)=>({
//         source_code:code,
//         language_id: languageId,
//         stdin: testcase.input,
//         expected_output: testcase.output
//     }));

    
//     const submitResult = await submitBatch(submissions);
    
//     const resultToken = submitResult.map((value)=> value.token);

//     const testResult = await submitToken(resultToken);
    

//     // submittedResult ko update karo
//     let testCasesPassed = 0;
//     let runtime = 0;
//     let memory = 0;
//     let status = 'accepted';
//     let errorMessage = null;


//     for(const test of testResult){
//         if(test.status_id==3){
//            testCasesPassed++;
//            runtime = runtime+parseFloat(test.time)
//            memory = Math.max(memory,test.memory);
//         }else{
//           if(test.status_id==4){
//             status = 'error'
//             errorMessage = test.stderr
//           }
//           else{
//             status = 'wrong'
//             errorMessage = test.stderr
//           }
//         }
//     }


//     // Store the result in Database in Submission
//     submittedResult.status   = status;
//     submittedResult.testCasesPassed = testCasesPassed;
//     submittedResult.errorMessage = errorMessage;
//     submittedResult.runtime = runtime;
//     submittedResult.memory = memory;

//     await submittedResult.save();
    
//     // ProblemId ko insert karenge userSchema ke problemSolved mein if it is not persent there.
    
//     // req.result == user Information

//     if(!req.result.problemSolved.includes(problemId)){
//       req.result.problemSolved.push(problemId);
//       await req.result.save();
//     }
    
//     const accepted = (status == 'accepted')
//     res.status(201).json({
//       accepted,
//       totalTestCases: submittedResult.testCasesTotal,
//       passedTestCases: testCasesPassed,
//       runtime,
//       memory
//     });
       
//     }
//     catch(err){
//       res.status(500).send("Internal Server Error "+ err);
//     }
// }

const submitCode = async (req, res) => {
    try {
        const userId = req.result._id;
        const problemId = req.params.id;
        let { code, language } = req.body;

        if (!userId || !code || !problemId || !language)
            return res.status(400).send("Some field missing");

        if (language === 'cpp') language = 'c++';

        // 1. Fetch the problem
        const problem = await Problem.findById(problemId);

        // 2. Create OR Update the submission (The Fix)
        // We use findOneAndUpdate with upsert: true.
        // This means: "Find existing submission. If found, update it. If not, create new."
        const submittedResult = await Submission.findOneAndUpdate(
            { userId: userId, problemId: problemId }, // Filter
            {
                code: code,
                language: language,
                status: 'pending',
                testCasesTotal: problem.hiddenTestCases.length,
                // Reset these fields in case it's a re-submission
                errorMessage: null,
                testCasesPassed: 0,
                runtime: 0,
                memory: 0
            },
            { new: true, upsert: true, setDefaultsOnInsert: true } // Options
        );

        // 3. Prepare Judge0 payload
        const languageId = getLanguageById(language);
        const submissions = problem.hiddenTestCases.map((testcase) => ({
            source_code: code,
            language_id: languageId,
            stdin: testcase.input,
            expected_output: testcase.output
        }));

        // 4. Run Code on Judge0
        const submitResult = await submitBatch(submissions);
        const resultToken = submitResult.map((value) => value.token);
        const testResult = await submitToken(resultToken);

        // 5. Calculate Results
        let testCasesPassed = 0;
        let runtime = 0;
        let memory = 0;
        let status = 'accepted';
        let errorMessage = null;

        for (const test of testResult) {
            if (test.status_id == 3) {
                testCasesPassed++;
                runtime = runtime + parseFloat(test.time || 0);
                memory = Math.max(memory, test.memory || 0);
            } else {
                if (test.status_id == 4) { // Wrong Answer
                    status = 'wrong';
                    errorMessage = test.stderr || test.compile_output || "Wrong Answer";
                } else if (test.status_id >= 5) { // Compilation/Runtime Errors
                    status = 'error';
                    errorMessage = test.stderr || test.compile_output || test.message;
                } else {
                    status = 'wrong'; // Default fallback
                }
            }
        }

        // If even one test case failed, the status is not accepted (unless it was a compilation error handled above)
        if (testCasesPassed < problem.hiddenTestCases.length && status === 'accepted') {
            status = 'wrong';
        }

        // 6. Update the submission with final results
        submittedResult.status = status;
        submittedResult.testCasesPassed = testCasesPassed;
        submittedResult.errorMessage = errorMessage;
        submittedResult.runtime = runtime;
        submittedResult.memory = memory;

        await submittedResult.save();

        // 7. Update User's "problemSolved" array if accepted
        // if (status === 'accepted' && !req.result.problemSolved.includes(problemId)) {
        //     req.result.problemSolved.push(problemId);
        //     await req.result.save();
        // }
        if (status === 'accepted') {
            // We use $addToSet. It only adds problemId if it DOES NOT exist in the array.
            // It is cleaner and atomic.
            await User.findByIdAndUpdate(userId, {
                $addToSet: { problemSolved: problemId }
            });
        }

        // 8. Send Response
        const accepted = (status == 'accepted');
        
        res.status(201).json({
            accepted,
            totalTestCases: submittedResult.testCasesTotal,
            passedTestCases: testCasesPassed,
            runtime,
            memory,
            error: errorMessage // Include error message for frontend to display
        });

    } catch (err) {
        console.error("Submission Error:", err);
        res.status(500).send("Internal Server Error: " + err.message);
    }
}

const runCode = async(req,res)=>{
    
     // 
     try{
      const userId = req.result._id;
      const problemId = req.params.id;

      let {code,language} = req.body;

     if(!userId||!code||!problemId||!language)
       return res.status(400).send("Some field missing");

   //    Fetch the problem from database
      const problem =  await Problem.findById(problemId);
   //    testcases(Hidden)
      if(language==='cpp')
        language='c++'

   //    Judge0 code ko submit karna hai

   const languageId = getLanguageById(language);

   const submissions = problem.visibleTestCases.map((testcase)=>({
       source_code:code,
       language_id: languageId,
       stdin: testcase.input,
       expected_output: testcase.output
   }));


   const submitResult = await submitBatch(submissions);
   
   const resultToken = submitResult.map((value)=> value.token);

   const testResult = await submitToken(resultToken);

    let testCasesPassed = 0;
    let runtime = 0;
    let memory = 0;
    let status = true;
    let errorMessage = null;

    for(const test of testResult){
        if(test.status_id==3){
           testCasesPassed++;
           runtime = runtime+parseFloat(test.time)
           memory = Math.max(memory,test.memory);
        }else{
          if(test.status_id==4){
            status = false
            errorMessage = test.stderr
          }
          else{
            status = false
            errorMessage = test.stderr
          }
        }
    }

   
  
   res.status(201).json({
    success:status,
    testCases: testResult,
    runtime,
    memory
   });
      
   }
   catch(err){
     res.status(500).send("Internal Server Error "+ err);
   }
}


module.exports = {submitCode,runCode};



//     language_id: 54,
//     stdin: '2 3',
//     expected_output: '5',
//     stdout: '5',
//     status_id: 3,
//     created_at: '2025-05-12T16:47:37.239Z',
//     finished_at: '2025-05-12T16:47:37.695Z',
//     time: '0.002',
//     memory: 904,
//     stderr: null,
//     token: '611405fa-4f31-44a6-99c8-6f407bc14e73',


// User.findByIdUpdate({
// })

//const user =  User.findById(id)
// user.firstName = "Mohit";
// await user.save();