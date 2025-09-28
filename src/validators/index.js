import {body} from 'express-validator'
import { UserAvailableRoles } from '../utils/constants.js'


export  const userRegistrationValidator = () => {
    return [
        body("email")
        .trim()
        .notEmpty().withMessage("Email is required")
        .isEmail().withMessage("Email is not valid"),

        body("username")
        .trim()
        .notEmpty().withMessage("Username is required ")
        .isLength({min:3}).withMessage("username should include 3 charrecter")
        .isLength({max:13}).withMessage("username not more than 13 charecter")
        .isLowercase().withMessage("please Enter lowerCase")
        ,
        body('password')
        .trim()
        .notEmpty().withMessage("Password is required ")
        .isStrongPassword().withMessage("Enter Strong Password "),

        body('fullName')
        .trim()
        .notEmpty().withMessage("Full name is required")
        .isLength({min:3}).withMessage("fullName should include 3 charrecter")
        .isLength({max:13}).withMessage("fullName not more than 13 charecter")
        ,
    ]
}

export const userForgotPasswordEmailValidator = () =>{
    return[
        body("email")
        .trim()
        .notEmpty().withMessage("Email is required")
        .isEmail().withMessage("Email is not valid"), 
    ]
}

export const userChangePasswordValidator = () =>{
    return [
         body('password')
        .trim()
        .notEmpty().withMessage("Password is required ")
        .isStrongPassword().withMessage("Enter Strong Password "),
    ]
}

export const userLoginValidator = () =>{

    return [
         body("email")
        .trim()
        .notEmpty().withMessage("Email is required")
        .isEmail().withMessage("Email is not valid")
         ,
        body('password')
        .trim()
        .notEmpty().withMessage("Password is required ")
        .isStrongPassword().withMessage("Enter Strong Password "),
    ]
}

export const createProjectValidator = () =>{

    return [
        body("name")
        .trim()
        .notEmpty().withMessage(" Project naem is required ")
        ,
        body("description")
        .notEmpty().withMessage("description of Project is required")
    ]

};

export const addMemberProjectValidator = () =>{
    return [
        body("email")
        .trim()
        .notEmpty().withMessage("Email is required")
        .isEmail().withMessage("Email is not valid")
        ,
        body("role")
        .notEmpty().withMessage("Role is required")
        .isIn(UserAvailableRoles).withMessage("Role is invalid")
    ]
}

export const addMemberProjectRoleValidator = () =>{
    return [
        body("email")
        .trim()
        .notEmpty().withMessage("Email is required")
        .isEmail().withMessage("Email is not valid")
        ,
        body("newRole")
        .notEmpty().withMessage("Role is required")
        .isIn(UserAvailableRoles).withMessage("Role is invalid")
    ]
}

export const noteContentValidator = () =>{
    return [
        body("content")
        .trim()
        .notEmpty().withMessage("Content is required")
    ]
}

export const createTaskValidator = () => {
    return [
        body("title")
        .trim()
        .notEmpty().withMessage("Title is required")
    ]
}