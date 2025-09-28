using System.ComponentModel.DataAnnotations;

namespace Music.Model
{
  public class User
  {
    public Guid userId {  get; set; }
    [Required]
    public string userName { get; set; }
    [Required]
    public string UserEmail { get; set; }
    [Required]
    public string firstName { get; set; }
    public string lastName { get; set; }
    [Required]
    public DateTime birthDate { get; set; }



  }
}
