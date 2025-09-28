using Microsoft.AspNetCore.Mvc;
using Microsoft.OpenApi.Any;
using ProjectK.Models;
using Microsoft.EntityFrameworkCore.Query.Internal;
using ProjectK.Helpers;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using ProjectK.Services;
using Microsoft.IdentityModel.Tokens;

namespace ProjectK.Controllers
{
    [ApiController]
    [Route(AppConstants.API_BASEPATH)]
    public class UserController : ControllerBase
    {
        private readonly ProjectKContext context;
        public UserController(ProjectKContext context)
        {
            this.context = context;
        }
        [HttpPost]
        [Route(AppConstants.API_SIGNUP)]
        public async Task<IActionResult> SignUp([FromBody] Users model)
        {
            if (await context.Users.AnyAsync(u => u.Email == model.Email))
            {
                return BadRequest(new { Message = "Email is already taken." });
            }

            if(await context.Users.AnyAsync(u => u.Username == model.Username))
            {
                return BadRequest(new { Message = "Username is already taken." });
            }
            
            if(await context.Users.AnyAsync(u=>u.PhoneNumber == model.PhoneNumber))
            {
                return BadRequest(new { Message = "Phone number is already taken." });
            }

            var user = new Users
            {
                Username = model.Username,
                Email = model.Email,
                Password = EncryptionService.HashData(model.Password), // Hash the password 
            };

            context.Users.Add(user);
            await context.SaveChangesAsync();

            HttpContext.Session.SetString("UserId", user.Id);
            HttpContext.Session.SetString("Username", user.Username);

            var sessionId = HttpContext.Session.Id;

            return Ok(new { Message = "User registered successfully.", SessionId = sessionId , TimeOutMinutes = AppConstants.TIMEOUTINMINUTE });
        }

        [HttpGet]
        [Route(AppConstants.API_GET_USER_PROFILE)]
        public IActionResult GetUserInfo()
        {
            var userId = HttpContext.Session.GetString("UserId");
            
            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized(new { Message = "No active session found." });
            }
            var user = context.Users.Find(userId);

            if (user == null)
            {
                return NotFound(new { Message = "User not found." });
            }

            return Ok(new
            {
                Username = user.Username,
                Email = user.Email,
                FullName = user.FullName,
                PhoneNumber = user.PhoneNumber,
            });
        }
        [HttpPost]
        [Route(AppConstants.API_SIGNIN)]
        public async Task<IActionResult> SignIn([FromBody] LoginModel model)
        {
            var user = await context.Users
                                    .Where(u => u.Email == model.EmailOrUsername || u.Username == model.EmailOrUsername)
                                    .FirstOrDefaultAsync();

            if (user == null)
            {
                return Unauthorized(new { Message = "Invalid credentials." });
            }

            if (!EncryptionService.VerifyHash(model.Password, user.Password))
            {
                return Unauthorized(new { Message = "Invalid credentials." });
            }

            HttpContext.Session.SetString("UserId", user.Id);
            HttpContext.Session.SetString("Username", user.Username);

            var sessionId = HttpContext.Session.Id;

            return Ok(new { Message = "User signed in successfully.", SessionId = sessionId , TimeOutMinutes = AppConstants.TIMEOUTINMINUTE });
        }
        [HttpGet]
        [Route(AppConstants.API_SIGNOUT)]
        public IActionResult SignOut()
        {
            HttpContext.Session.Clear();
            return Ok(new { Message =  "User signed out successfully."});
        }

    }
}
