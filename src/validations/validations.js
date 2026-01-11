import Joi from "joi"

class Validations{
    checkSchema= Joi.object({
        username:Joi.string().alphanum().required(),
        password:Joi.string().pattern( new RegExp('^[a-zA-Z0-9]{6,30}$')).required()

    })
    
}
export default new Validations()