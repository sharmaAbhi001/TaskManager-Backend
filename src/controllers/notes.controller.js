import mongoose from "mongoose";
import Note from "../models/note.models.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/err-Api.js";
import ApiResponse from "../utils/res-Api.js"



const createNotes = asyncHandler(
    async (req,res) => {

        // take data 
        const userInfo = req.user;
        const {projectId} = req.params;

        const {content} = req.body;

   

        // these line of code are already validation in between routing so it is upon you to use it or not 
        // if(!userInfo || !projectId){
        //     return res.status(404).json(
        //         new ApiError(404,"please provide us valid information ")
        //     );
        // }


     const note =    await Note.create({
            createdBy: new mongoose.Types.ObjectId(userInfo._id),
            project: new mongoose.Types.ObjectId(projectId),
            content:content
        })

        if(!note){
            return res.status(500).json(
                new ApiError(500,"Something went wrong")
            );
        }

        res.status(201).json(
            new ApiResponse(201,note,"note created successfully")
        )



    }
);

const getNotes = asyncHandler(
    async (req,res) => {
        
const {projectId} = req.params;

 const notes =  await Note.find({
    project:new mongoose.Types.ObjectId(projectId)
});


res.status(200).json(
    new ApiResponse(200,notes,"all notes are here")
)


    }
)

const updateNotes = asyncHandler(
    async (req,res) => {
        
        // get data 
        const {content} = req.body;
        const {noteId} = req.query;

        console.log(noteId)

        // find note 

        const existingNote = await Note.findOne({
            _id: new mongoose.Types.ObjectId(noteId)
        });

        if(!existingNote){
            return res.status(500).json(
                new ApiError(500,"Note not found")
            )
        }

        existingNote.content = content;
        await existingNote.save();

        res.status(201).json(
            new ApiResponse(201,existingNote,"note updated successfully")
        )

    }
)

const deleteNote = asyncHandler(
    async (req,res) => {
        
        const {noteId} = req.query;

     const deletedNote =   await Note.findOneAndDelete({
            _id: new mongoose.Types.ObjectId(noteId)
        });

        if(!deleteNote)
        {
           return res.status(500).json(
            new ApiError(500,"something wentwrong ")
           )
        }

        res.status(200).json(
            new ApiResponse(200,deleteNote,"note deleted successfully")
        
        )

    }
)


export {createNotes,getNotes,updateNotes,deleteNote}
