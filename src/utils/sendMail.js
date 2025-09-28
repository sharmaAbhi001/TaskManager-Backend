import Mailgen from "mailgen";
import nodemailer from 'nodemailer'

export const sendMail = async (options) => {
    
const mailGenerator = new Mailgen({
    theme:'default',
    product:{
         name: 'Mailgen',
        link: 'https://mailgen.js/'
    }
})
    
const emailHTML = mailGenerator.generate(options.mailGenContent);
const emailText = mailGenerator.generatePlaintext(options.mailGenContent);


const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port: process.env.MAIL_HOST_PORT,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.MAIL_HOST_USERNAME,
    pass: process.env.MAIL_HOST_PASSWORD,
  },
});


const option = {
    from: '"Maddison Foo Koch" <maddison53@ethereal.email>',
    to: options.email,
    subject: options.subject,
    text: emailText, // plain‑text body
    html: emailHTML, // HTML body
  }

  try {
    
  await transporter.sendMail(option)
  } catch (error) {
    console.log(error.message)
  }



    }

export const mailVerification = (username,verificationUrl) =>{
return {
     body:{
    name:username,
    intro:"Welcome to my team",
    action:{
        instructions:"to To verify Your mail click here",
        button:{
          color:"#22BC66",
          text:"Verify Your Email",
          link:verificationUrl
        }
    },
   outro: 'Need help, or have questions? Just reply to this email, we\'d love to help.' 
 }
}


}

export const mailPasswordReset = (username,forgotURL) =>{

  return {
     body:{
    name:username,
    intro:"Reset your Password ",
    action:{
        instructions:"this mail is for Reset your Password",
        button:{
          color:"#22BC66",
          text:"Reset Your password",
          link:forgotURL
        }
    },
   outro: 'If you are apply for the mail please ignore it ,Need help, or have questions? Just reply to this email, we\'d love to help.' 
 }
  }

}